# cPanel Python App (Passenger) entry point.
# Point the "App Root" of your cPanel Python app at this directory and
# configure "App Startup File" as `passenger_wsgi.py` and "Application URL"
# as `/api` (or the subdirectory you chose for the backend).
from app import create_app

application = create_app()
