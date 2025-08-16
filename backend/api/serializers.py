from rest_framework import serializers
from .models import User, ProcessedImage


class UserSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True, max_length=30)
    last_name = serializers.CharField(required=False, allow_blank=True, max_length=150)

    def validate_username(self, value):
        if User.objects(username=value).first():
            raise serializers.ValidationError(
                "A user with that username already exists."
            )
        return value

    def validate_email(self, value):
        if User.objects(email=value).first():
            raise serializers.ValidationError("A user with that email already exists.")
        return value

    def create(self, validated_data):
        user = User(
            username=validated_data["username"],
            email=validated_data["email"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
        )
        user.set_password(validated_data["password"])
        user.save()
        return user


class ImageUploadSerializer(serializers.Serializer):
    image = serializers.ImageField(required=True)
    is_public = serializers.BooleanField(required=False)


class ProcessedImageSerializer(serializers.Serializer):
    id = serializers.CharField(read_only=True)
    yolo_tags = serializers.ListField(child=serializers.CharField())
    resnet_tags = serializers.ListField(child=serializers.CharField())
    is_public = serializers.BooleanField()
    image_url = serializers.SerializerMethodField()

    def get_image_url(self, obj):
        request = self.context.get("request")
        if request:
            # We will create the 'image-file' URL name in the urls.py file
            return request.build_absolute_uri(f"/api/image-file/{obj.id}/")
        return ""
