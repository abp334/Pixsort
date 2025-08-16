from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # Auth
    path("signup/", views.SignUpView.as_view(), name="signup"),
    path("login/", views.LoginView.as_view(), name="login"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # Image Upload
    path("upload/", views.ImageUploadView.as_view(), name="image-upload"),
    # Image Galleries (Lists of image data)
    path("images/", views.UserImagesView.as_view(), name="user-images"),
    path("public-images/", views.PublicImagesView.as_view(), name="public-images"),
    # Serves the actual image file from the database
    path(
        "image-file/<str:image_id>/", views.ImageFileView.as_view(), name="image-file"
    ),
]
