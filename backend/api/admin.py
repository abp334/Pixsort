from django.contrib import admin

# We are commenting out all model registrations because:
# 1. The Django admin is not compatible with MongoEngine models out-of-the-box.
# 2. The 'ProcessedImage' model does not exist yet.
# This allows the application to run without crashing.

# from .models import User
# from .models import ProcessedImage

# admin.site.register(User)
# admin.site.register(ProcessedImage)
