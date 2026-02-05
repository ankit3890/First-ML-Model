#!/bin/bash
# Check if we are in the script's directory, if not change to it
cd "$(dirname "$0")"

# Run streamlit using the absolute path to the virtual environment's executable
"/media/alex/20B29C68B29C43E6/Users/ankit/Desktop/python/Machine Learning/EDA, cleaning, extraction/Practice/.venv/bin/streamlit" run app.py
