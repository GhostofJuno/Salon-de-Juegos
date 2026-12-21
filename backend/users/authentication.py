from firebase_admin import auth
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed


class FirebaseUser:
    is_authenticated = True

    def __init__(self, uid, email):
        self.uid = uid
        self.email = email


class FirebaseAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None
        token = header.split(" ", 1)[1].strip()
        try:
            decoded = auth.verify_id_token(token)
        except Exception:
            raise AuthenticationFailed("Token inválido o vencido")
        return (FirebaseUser(decoded["uid"], decoded.get("email")), None)

    def authenticate_header(self, request):
        return "Bearer"