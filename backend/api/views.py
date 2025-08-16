from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from .serializers import UserSerializer, ImageUploadSerializer, ProcessedImageSerializer
from .models import User, ProcessedImage
from rest_framework_simplejwt.tokens import RefreshToken
import uuid
from django.http import HttpResponse

# ML Model Imports and Loading
from ultralytics import YOLO
from keras.applications.resnet50 import (
    ResNet50,
    preprocess_input,
    decode_predictions,
)
from keras.preprocessing import image as tf_image
import numpy as np
from PIL import Image
import io

print("[STARTUP] Loading YOLOv8n model into memory...")
YOLO_MODEL = YOLO("yolov8n.pt")
print("[STARTUP] YOLOv8n model loaded successfully.")

print("[STARTUP] Loading ResNet50 model into memory...")
RESNET_MODEL = ResNet50(weights="imagenet")
print("[STARTUP] ResNet50 model loaded successfully.")


# --- Authentication Views ---
class SignUpView(generics.CreateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        username = request.data.get("username")
        password = request.data.get("password")
        user = User.objects(username=username).first()
        if user and user.check_password(password):
            refresh = RefreshToken()
            refresh["user_id"] = str(user.id)
            refresh["username"] = user.username
            refresh["jti"] = uuid.uuid4().hex
            return Response(
                {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                }
            )
        return Response(
            {"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED
        )


# --- Image Processing and Gallery Views ---
class ImageUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        upload_serializer = ImageUploadSerializer(data=request.data)
        if not upload_serializer.is_valid():
            return Response(
                upload_serializer.errors, status=status.HTTP_400_BAD_REQUEST
            )

        user = request.user
        image_file = upload_serializer.validated_data["image"]
        is_public = upload_serializer.validated_data.get("is_public", False)

        try:
            img_bytes = image_file.read()
            img = Image.open(io.BytesIO(img_bytes))
            yolo_results = YOLO_MODEL(img)
            yolo_objects = list(
                set([YOLO_MODEL.names[int(c)] for c in yolo_results[0].boxes.cls])
            )
            if img.mode != "RGB":
                img = img.convert("RGB")
            img_for_resnet = img.resize((224, 224))
            x = tf_image.img_to_array(img_for_resnet)
            x = np.expand_dims(x, axis=0)
            x = preprocess_input(x)
            preds = RESNET_MODEL.predict(x)
            resnet_tags = [tag for _, tag, _ in decode_predictions(preds, top=3)[0]]

            image_file.seek(0)
            processed_image = ProcessedImage(
                user=user,
                yolo_tags=yolo_objects,
                resnet_tags=resnet_tags,
                is_public=is_public,
            )
            processed_image.original_image.put(
                image_file,
                content_type=image_file.content_type,
                filename=image_file.name,
            )
            processed_image.save()

            result_serializer = ProcessedImageSerializer(
                processed_image, context={"request": request}
            )
            return Response(result_serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            print(f"Error during image processing: {e}")
            return Response(
                {"error": "Failed to process image."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class UserImagesView(generics.ListAPIView):
    serializer_class = ProcessedImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ProcessedImage.objects.filter(user=self.request.user)


class PublicImagesView(generics.ListAPIView):
    serializer_class = ProcessedImageSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return ProcessedImage.objects.filter(is_public=True)


class ImageFileView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, image_id):
        try:
            image_doc = ProcessedImage.objects.get(id=image_id)

            # --- THIS IS THE FINAL FIX ---
            # Compare the user's ID to the image owner's ID for a reliable check.
            is_owner = (
                request.user.is_authenticated and request.user.id == image_doc.user.id
            )

            # If the image isn't public and the requester is not the owner, deny access.
            if not image_doc.is_public and not is_owner:
                return Response(
                    {"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN
                )

            # Otherwise, serve the image file.
            image_file = image_doc.original_image.read()
            content_type = image_doc.original_image.content_type
            return HttpResponse(image_file, content_type=content_type)
        except ProcessedImage.DoesNotExist:
            return Response(
                {"error": "Image not found"}, status=status.HTTP_404_NOT_FOUND
            )
