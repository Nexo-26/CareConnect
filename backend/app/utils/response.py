from fastapi.responses import JSONResponse
from typing import Any, Optional, Dict

def make_response(
    success: bool,
    data: Optional[Any] = None,
    message: Optional[str] = None,
    meta: Optional[Dict[str, Any]] = None,
    status_code: int = 200
) -> JSONResponse:
    """Helper to build standardized JSON response structures."""
    content = {"success": success}
    if data is not None:
        content["data"] = data
    else:
        content["data"] = {}
        
    if message is not None:
        content["message"] = message
    else:
        content["message"] = ""
        
    if meta is not None:
        content["meta"] = meta
        
    return JSONResponse(status_code=status_code, content=content)

def success_response(
    data: Optional[Any] = None,
    message: Optional[str] = None,
    meta: Optional[Dict[str, Any]] = None,
    status_code: int = 200
) -> JSONResponse:
    """Returns a standardized 200/201 Success envelope."""
    return make_response(
        success=True,
        data=data,
        message=message,
        meta=meta,
        status_code=status_code
    )

def error_response(
    message: str,
    data: Optional[Any] = None,
    status_code: int = 400
) -> JSONResponse:
    """Returns a standardized client or server error envelope."""
    return make_response(
        success=False,
        data=data,
        message=message,
        status_code=status_code
    )
