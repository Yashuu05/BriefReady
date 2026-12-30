import re

def clean_text(text: str, keep_punctuation: bool = False) -> str:
    # 1. Convert to lowercase
    text = text.lower()
    
    # 2. Remove special characters and punctuation (optional)
    if not keep_punctuation:
        text = re.sub(r"[^a-z0-9\s]", "", text)
        
    # 3. Remove leading/trailing whitespace and collapse internal spaces/tabs/newlines
    cleaned = " ".join(text.split())
    
    return cleaned