#!/bin/bash

# Function to handle cleanup on exit
cleanup() {
    echo "Stopping servers..."
    kill $(jobs -p)
    exit
}

trap cleanup SIGINT SIGTERM

echo "Starting FastAPI Backend..."
# Run backend in background using the local venv
"/media/alex/20B29C68B29C43E6/Users/ankit/Desktop/python/Machine Learning/EDA, cleaning, extraction/Practice/.venv/bin/python" -m uvicorn api:app --reload --port 8000 &
BACKEND_PID=$!

echo "Starting React Frontend..."
cd frontend
npm run dev -- --host &
FRONTEND_PID=$!

echo "Servers are running!"
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo "Press Ctrl+C to stop both."

wait $BACKEND_PID $FRONTEND_PID

# to run the frontend an dbackend>>> bash run_fullstack.sh
