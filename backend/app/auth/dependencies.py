from fastapi import Depends

from app.auth.oauth2 import get_current_user as oauth2_get_current_user


def get_current_user(current_user=Depends(oauth2_get_current_user)):
    return current_user

