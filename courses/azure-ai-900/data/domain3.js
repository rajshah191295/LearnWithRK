/* Domain 3 of AI-900: computer vision workloads on Azure. Our own writing throughout. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  id: "d3",
  number: 3,
  title: "Describe features of computer vision workloads on Azure",
  weight: 19,
  summary: "This domain tests the main kinds of computer vision solution: image classification, object detection, optical character recognition (OCR) and facial detection and analysis. It then asks which Azure service does each job, mainly Azure AI Vision and Azure AI Face, with Azure AI Document Intelligence for forms. The key skill is telling similar-sounding tasks apart, such as classifying an image versus locating objects in it, or detecting a face versus identifying a person.",
  objectives: [
    "Tell image classification, object detection and semantic segmentation apart.",
    "Describe OCR and when to use document processing instead.",
    "Explain the difference between facial detection, facial analysis and facial recognition.",
    "Describe the capabilities of Azure AI Vision.",
    "Describe Azure AI Face and the responsible AI limits Microsoft places on it."
  ],
  tasks: [
    {
      id: "3.1",
      title: "Identify common types of computer vision solution",
      lessons: [
        {
          id: "3.1.1",
          skill: "Identify features of image classification and object detection solutions.",
          title: "Image classification and object detection",
          minutes: 11,
          content: [
            { type: "p", text: "To a computer, an image is a grid of pixel values. Vision models, usually deep learning models such as **convolutional neural networks (CNNs)** or newer Transformer-based models, learn to turn those pixels into useful answers. The question is **what kind of answer** you need." },
            { type: "table", headers: ["Solution", "Answers the question", "Output", "Example"], rows: [
              ["Image classification", "What is this image of?", "One label (or several) for the whole image", "Is this X-ray normal or abnormal?"],
              ["Object detection", "What objects are in the image, and where?", "A label plus a bounding box for each object", "Find every car and person in a street photo"],
              ["Semantic segmentation", "Which pixels belong to which thing?", "A class for each pixel (a mask)", "Mark the exact outline of a road for a self-driving system"]
            ] },
            { type: "h", text: "Choosing between them" },
            { type: "ul", items: [
              "If one label for the whole picture is enough, use **classification**.",
              "If you need to **count** objects or know **where** they are, use **object detection**.",
              "If you need **exact shapes** rather than boxes, use **segmentation**."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "The words **bounding box**, **locate**, **count** or **coordinates** in a scenario point to object detection, not classification." },
            { type: "scenario", situation: "A fruit packer photographs each crate and wants to know how many apples in it are bruised and where they sit so a robot can remove them.", question: "Classification or object detection?", answer: "Object detection, because the system must find each bruised apple and its location. Classification would only say whether the crate photo as a whole contains bruised apples." }
          ],
          keyTerms: [
            { term: "Image classification", def: "Assigning one or more labels to a whole image." },
            { term: "Object detection", def: "Finding objects in an image and returning a label and bounding box for each." },
            { term: "Bounding box", def: "A rectangle, given by coordinates, that marks where an object is in an image." },
            { term: "Semantic segmentation", def: "Classifying every pixel of an image to mark the exact shape of objects." }
          ],
          examTips: [
            "Whole-image label = classification; label + location = object detection.",
            "Counting items in a photo needs object detection.",
            "Pixel-level outlines point to segmentation."
          ],
          sources: [
            { title: "What is Azure AI Vision?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview" }
          ]
        },
        {
          id: "3.1.2",
          skill: "Identify features of optical character recognition solutions.",
          title: "Optical character recognition and documents",
          minutes: 11,
          content: [
            { type: "p", text: "**Optical character recognition (OCR)** finds and reads text in images: printed or handwritten words on signs, photos, scanned pages or screenshots. It returns the text, usually line by line and word by word, with the position of each piece on the page." },
            { type: "table", headers: ["Need", "Best fit", "Why"], rows: [
              ["Read all the text on a street sign or a photo of a whiteboard", "OCR (the Read feature of Azure AI Vision)", "You only need the words and where they are"],
              ["Pull the total, date and vendor from receipts", "Azure AI Document Intelligence (prebuilt receipt model)", "It understands the document's structure and returns named fields"],
              ["Extract tables and key-value pairs from your own forms", "Azure AI Document Intelligence (layout or custom models)", "It learns or detects layout, not just characters"]
            ] },
            { type: "h", text: "What OCR handles" },
            { type: "ul", items: [
              "Printed and handwritten text, in many languages.",
              "Text at angles or on curved surfaces, such as a label on a bottle.",
              "Multi-page documents such as PDFs, returning text with its location."
            ] },
            { type: "callout", kind: "note", title: "Name change", text: "Azure AI Document Intelligence was previously called **Form Recognizer**. Older material may use that name." },
            { type: "scenario", situation: "A museum wants to digitise thousands of handwritten letters so researchers can search their text.", question: "Which capability is needed first?", answer: "OCR that supports handwriting, to turn each scanned letter into searchable text. Document Intelligence's prebuilt invoice or receipt models would not help, because letters have no fixed fields to extract." }
          ],
          keyTerms: [
            { term: "Optical character recognition (OCR)", def: "Detecting and reading printed or handwritten text in images and documents." },
            { term: "Azure AI Document Intelligence", def: "An Azure service that extracts text, key-value pairs, tables and fields from documents (formerly Form Recognizer)." },
            { term: "Prebuilt model", def: "A ready-made model for a common document type, such as invoices, receipts or ID documents." }
          ],
          examTips: [
            "‘Read the text’ = OCR. ‘Get the invoice number and total’ = Document Intelligence.",
            "OCR returns text with its position on the page.",
            "Handwriting is supported by OCR; do not rule it out on that basis."
          ],
          sources: [
            { title: "OCR - Optical Character Recognition (Azure AI Vision)", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-ocr" },
            { title: "What is Azure AI Document Intelligence?", url: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/overview" }
          ]
        },
        {
          id: "3.1.3",
          skill: "Identify features of facial detection and facial analysis solutions.",
          title: "Facial detection, analysis and recognition",
          minutes: 10,
          content: [
            { type: "p", text: "Face-related vision tasks sound alike but do very different things, and they carry very different privacy risks. AI-900 tests whether you can tell them apart." },
            { type: "table", headers: ["Task", "Question it answers", "Example"], rows: [
              ["Facial detection", "Is there a face, and where is it?", "Blur all faces in street photos before publishing"],
              ["Facial analysis", "What can be measured about this face, such as head pose, whether eyes are open, or whether glasses or a mask are present?", "Check that an ID photo is front-facing and not blurred"],
              ["Facial verification", "Are these two images the same person? (one-to-one)", "Match a selfie to the photo on a passport during sign-up"],
              ["Facial identification", "Who is this, from a group of known people? (one-to-many)", "Recognise registered employees at a door"]
            ] },
            { type: "h", text: "Why the distinction matters" },
            { type: "ul", items: [
              "Detection alone does not know who anyone is, so it carries the least risk.",
              "Verification and identification use facial features as biometric data and need strong privacy safeguards and consent.",
              "Inferring emotions or sensitive traits from a face is unreliable and can cause harm, so Microsoft has withdrawn such features from general use (see lesson 3.2.2)."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "‘Find the faces’ is detection. ‘Is this the same person?’ is verification. ‘Who is this?’ is identification." },
            { type: "scenario", situation: "A photo app wants to automatically crop group photos so that no one's face is cut off at the edge.", question: "Which face capability is needed?", answer: "Facial detection, which returns the location of each face. Identification is unnecessary and would add privacy risk, because the app does not need to know who anyone is." }
          ],
          keyTerms: [
            { term: "Facial detection", def: "Finding human faces in an image and returning their locations." },
            { term: "Facial analysis", def: "Returning attributes of a detected face, such as head pose, blur or whether glasses are worn." },
            { term: "Facial verification", def: "Checking whether two face images belong to the same person (one-to-one)." },
            { term: "Facial identification", def: "Matching a face against a set of known people to find who it is (one-to-many)." }
          ],
          examTips: [
            "Detection returns a bounding box for each face, with no identity.",
            "Verification is one-to-one; identification is one-to-many.",
            "Expect responsible AI angles in every face question."
          ],
          sources: [
            { title: "What is the Azure AI Face service?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-identity" }
          ]
        }
      ]
    },
    {
      id: "3.2",
      title: "Identify Azure tools and services for computer vision tasks",
      lessons: [
        {
          id: "3.2.1",
          skill: "Describe capabilities of the Azure AI Vision service.",
          title: "Azure AI Vision capabilities",
          minutes: 12,
          content: [
            { type: "p", text: "**Azure AI Vision** is a prebuilt Azure AI service for analysing images and video. You send it an image, and it returns information without you training a model. Its **Image Analysis** feature covers most general-purpose needs." },
            { type: "table", headers: ["Capability", "What you get"], rows: [
              ["Captions and dense captions", "A human-readable sentence describing the image, or descriptions of regions within it"],
              ["Tags", "Keywords for things in the image, such as ‘outdoor’, ‘dog’, ‘grass’"],
              ["Object detection", "Common objects with bounding boxes"],
              ["People detection", "Locations of people in the image"],
              ["Smart crop", "Suggested thumbnails that keep the area of interest"],
              ["OCR (Read)", "Printed and handwritten text with locations"]
            ] },
            { type: "h", text: "Prebuilt or custom?" },
            { type: "ul", items: [
              "Prebuilt analysis recognises thousands of everyday objects and concepts.",
              "When you need your **own** categories (for example, your product range or types of machine fault), you train a **custom image classification or object detection model** with your own labelled images.",
              "Custom models need examples of each class or object you care about; more varied images give better results."
            ] },
            { type: "callout", kind: "tip", title: "Which service?", text: "General description, tags, objects and text in images: **Azure AI Vision**. Faces in detail: **Azure AI Face**. Structured fields from forms: **Azure AI Document Intelligence**." },
            { type: "scenario", situation: "A news website wants automatic alt text for thousands of archive photos to improve accessibility.", question: "Which Azure AI Vision capability fits?", answer: "Image captioning, which writes a sentence describing each image. Tags alone give single keywords, which are less useful as alt text for screen-reader users." }
          ],
          keyTerms: [
            { term: "Azure AI Vision", def: "A prebuilt Azure AI service that analyses images for captions, tags, objects, people and text." },
            { term: "Image Analysis", def: "The Azure AI Vision feature that extracts visual features such as captions, tags and objects." },
            { term: "Custom vision model", def: "An image classification or object detection model trained on your own labelled images." },
            { term: "Smart crop", def: "A capability that suggests thumbnails focused on the most important part of an image." }
          ],
          examTips: [
            "Describe an image in a sentence = captioning.",
            "Your own product categories = train a custom model with labelled images.",
            "Azure AI Vision needs no training for its prebuilt features."
          ],
          sources: [
            { title: "What is Image Analysis?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-image-analysis" },
            { title: "What is Azure AI Vision?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview" }
          ]
        },
        {
          id: "3.2.2",
          skill: "Describe capabilities of the Azure AI Face detection service.",
          title: "Azure AI Face and responsible use",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure AI Face** detects and analyses human faces. Anyone can use its **face detection** to find faces and return attributes such as head pose, blur, exposure, whether glasses or a mask are worn, and facial landmarks (points such as the eyes and nose)." },
            { type: "h", text: "Limited Access features" },
            { type: "ul", items: [
              "**Face verification** (one-to-one) and **face identification** (one-to-many) are **Limited Access** features: customers must apply to Microsoft and be approved for an allowed use case.",
              "Microsoft retired the ability to infer **emotional state** and identity-related attributes such as **gender** and **age** from faces, because such inferences can be unreliable and misused.",
              "**Liveness detection** helps confirm that a real person, not a photo or video, is in front of the camera during verification."
            ] },
            { type: "table", headers: ["Request", "Available?"], rows: [
              ["Find faces and blur them", "Yes, face detection"],
              ["Check whether a face is wearing glasses or is blurred", "Yes, face attributes from detection"],
              ["Match a selfie to an ID photo", "Only with Limited Access approval"],
              ["Estimate whether a shopper is happy or angry", "No, emotion inference was retired"]
            ] },
            { type: "callout", kind: "warning", title: "Responsible AI", text: "Face questions often test the **privacy and security**, **fairness** and **transparency** principles: get consent, tell people when face technology is used, and avoid inferring sensitive traits." },
            { type: "scenario", situation: "A retailer asks for a system that estimates each shopper's age and mood from store cameras to target advertising.", question: "Can Azure AI Face provide this?", answer: "No. Microsoft retired age and emotion inference from Azure AI Face, and the use case raises fairness and privacy concerns. The retailer could use face detection only for privacy needs such as blurring faces." }
          ],
          keyTerms: [
            { term: "Azure AI Face", def: "An Azure AI service that detects, analyses and, with approval, verifies or identifies faces." },
            { term: "Limited Access", def: "A Microsoft policy requiring approval before using sensitive capabilities such as face identification." },
            { term: "Facial landmarks", def: "Key points on a face, such as the corners of the eyes and mouth." },
            { term: "Liveness detection", def: "Checking that a real, present person is in front of the camera, not a photo or video." }
          ],
          examTips: [
            "Detection and attributes such as glasses, blur and head pose are generally available.",
            "Identification and verification need Limited Access approval.",
            "Emotion, age and gender inference are not offered any more; options offering them are wrong."
          ],
          sources: [
            { title: "What is the Azure AI Face service?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-identity" },
            { title: "Limited Access to Face API", url: "https://learn.microsoft.com/en-us/legal/cognitive-services/computer-vision/limited-access-identity" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d3-q1", skill: "3.1.1", type: "single", difficulty: "easy",
      question: "A wildlife charity wants to sort camera-trap photos into folders: ‘deer’, ‘fox’, ‘badger’ or ‘empty’. Each photo gets one label. Which solution type is this?",
      options: ["Object detection", "Image classification", "OCR", "Facial analysis"],
      answer: [1],
      explanation: "One label for each whole image is image classification. Object detection would be needed only if the charity wanted to count or locate each animal in the photo." },
    { id: "d3-q2", skill: "3.1.1", type: "single", difficulty: "medium",
      question: "A car park operator wants to count the number of free spaces in each overhead camera image. Which solution type fits best?",
      options: ["Image classification", "Speech recognition", "Object detection", "Sentiment analysis"],
      answer: [2],
      explanation: "Counting requires finding each car (or each empty space) with a bounding box, which is object detection. Classification gives one label for the whole image, so it cannot count." },
    { id: "d3-q3", skill: "3.1.1", type: "multi", difficulty: "medium",
      question: "Which two outputs come from an object detection model? (Choose two.)",
      options: ["A class label for each object found", "A translated caption", "A bounding box for each object", "A sentiment score", "A spoken description"],
      answer: [0, 2],
      explanation: "Object detection returns what each object is and where it is (a bounding box). Translation, sentiment and speech are language tasks, not detection outputs." },
    { id: "d3-q4", skill: "3.1.2", type: "single", difficulty: "easy",
      question: "A delivery company wants to read house numbers from photos taken by drivers. Which capability is needed?",
      options: ["Optical character recognition", "Facial detection", "Clustering", "Image classification"],
      answer: [0],
      explanation: "Reading text and numbers in an image is OCR. Image classification would label the photo (for example ‘front door’) but would not read the number." },
    { id: "d3-q5", skill: "3.1.2", type: "single", difficulty: "medium",
      question: "An expenses app must extract the merchant, date and total from photos of receipts. Which Azure service fits best?",
      options: ["Azure AI Face", "Azure AI Speech", "Azure AI Vision tags", "Azure AI Document Intelligence with its prebuilt receipt model"],
      answer: [3],
      explanation: "Document Intelligence's prebuilt receipt model returns named fields such as merchant and total. Plain OCR or tags would return text or keywords without knowing which value is the total." },
    { id: "d3-q6", skill: "3.1.3", type: "single", difficulty: "medium",
      question: "A banking app compares a customer's selfie with the photo on their driving licence to confirm they are the same person. Which face task is this?",
      options: ["Facial detection", "Facial verification", "Facial identification", "Image classification"],
      answer: [1],
      explanation: "Comparing two images to confirm one person is one-to-one verification. Identification is one-to-many: finding who someone is among many known people." },
    { id: "d3-q7", skill: "3.1.3", type: "single", difficulty: "easy",
      question: "A video team wants to blur every face in crowd footage before broadcast. Which capability is enough?",
      options: ["Facial identification", "Facial verification", "Facial detection", "Optical character recognition"],
      answer: [2],
      explanation: "Blurring only needs to know where faces are, which is facial detection. Identification would add unnecessary privacy risk by working out who people are." },
    { id: "d3-q8", skill: "3.2.1", type: "multi", difficulty: "medium",
      question: "Which two tasks can Azure AI Vision's prebuilt Image Analysis do without training? (Choose two.)",
      options: ["Generate a caption describing a photo", "Identify a named employee from their face", "Extract the total from an invoice as a named field", "Return tags such as ‘beach’ and ‘sunset’", "Translate speech into text"],
      answer: [0, 3],
      explanation: "Captions and tags are prebuilt Image Analysis features. Identifying people is an Azure AI Face Limited Access feature, invoice fields come from Document Intelligence, and speech is handled by Azure AI Speech." },
    { id: "d3-q9", skill: "3.2.1", type: "single", difficulty: "hard",
      question: "A factory needs to detect three specific types of weld defect that do not appear in general image datasets. What is the best approach?",
      options: ["Use the prebuilt tags from Image Analysis", "Use Azure AI Face", "Use OCR on the weld images", "Train a custom object detection model with labelled images of each defect"],
      answer: [3],
      explanation: "Defects unique to the factory need a custom model trained on labelled examples. Prebuilt tags only know general concepts and will not recognise these specific defect types." },
    { id: "d3-q10", skill: "3.2.2", type: "single", difficulty: "medium",
      question: "A company wants to use Azure AI Face to identify registered staff at building entrances. What must it do first?",
      options: ["Nothing; identification is available to everyone", "Apply for and be approved under Microsoft's Limited Access policy", "Train an image classification model", "Enable emotion detection"],
      answer: [1],
      explanation: "Face identification and verification are Limited Access features that need Microsoft's approval for an allowed use. Emotion detection has been retired, so it cannot be enabled." },
    { id: "d3-q11", skill: "3.2.2", type: "multi", difficulty: "hard",
      question: "Which two face-related requests should NOT be expected from Azure AI Face? (Choose two.)",
      options: ["Detect where faces are in an image", "Estimate a person's emotional state", "Return head pose and blur attributes", "Infer a person's gender", "Detect whether a face wears glasses"],
      answer: [1, 3],
      explanation: "Microsoft retired emotion and gender inference from Azure AI Face for responsible AI reasons. Detection, head pose, blur and glasses attributes are still part of face detection." },
    { id: "d3-q12", skill: "3.2.2", type: "single", difficulty: "medium",
      question: "During remote identity checks, a company wants to stop people holding up a printed photo of someone else. Which capability helps?",
      options: ["Smart crop", "Liveness detection", "Dense captions", "Object tagging"],
      answer: [1],
      explanation: "Liveness detection checks that a real person is present rather than a photo or video. Smart crop only chooses a thumbnail area and offers no protection against spoofing." }
  ]
};
