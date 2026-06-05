import cv2
import easyocr

reader = easyocr.Reader(['en'])

def extract_text(image_path):

    img = cv2.imread(image_path)

    gray = cv2.cvtColor(
        img,
        cv2.COLOR_BGR2GRAY
    )

    gray = cv2.GaussianBlur(
        gray,
        (3, 3),
        0
    )

    thresh = cv2.threshold(
        gray,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )[1]

    temp_path = "temp_processed.png"

    cv2.imwrite(
        temp_path,
        thresh
    )

    result = reader.readtext(
        temp_path,
        paragraph=True
    )

    text = ""

    print("\n========== OCR RESULT ==========\n")

    for item in result:

        detected_text = item[1]

        print(detected_text)

        text += detected_text + "\n"

    return text