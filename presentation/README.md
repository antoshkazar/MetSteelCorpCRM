# Presentation generation

This folder contains a small Python script that builds `solution-presentation.pptx` with the required slides for the AI-Challenge case.

## Prerequisites
- Python 3.9+ recommended

## Setup
```bash
cd presentation
python -m venv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Generate the presentation
```bash
python generate_presentation.py
```

Output: `solution-presentation.pptx` in this folder.

## What’s inside
- Title, task/business value, architecture overview
- Implemented / partial / not implemented requirements (from docs/10-user-stories-and-coverage.md)
- Key screens & flows
- AI tools usage and representative prompts
