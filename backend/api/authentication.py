from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken
from .models import User


class MongoEngineJWTAuthentication(JWTAuthentication):
    """
    Custom authentication class for MongoEngine User model.
    This class tells the JWT library how to find a user in the MongoDB
    database using the 'user_id' from the token's payload.
    """

    def get_user(self, validated_token):
        """
        Attempts to find and return a user using the given validated token.
        """
        try:
            user_id = validated_token["user_id"]
        except KeyError:
            raise InvalidToken("Token contained no recognizable user identification")

        try:
            # Find the user in the 'users' collection by their ObjectId
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return None  # The user does not exist.

        return user
