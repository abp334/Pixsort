from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    # This line tells Django that all URLs starting with 'api/'
    # should be handled by the 'api.urls' file.
    path("api/", include("api.urls")),
]
