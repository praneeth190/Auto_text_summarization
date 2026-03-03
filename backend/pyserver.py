from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import BartForConditionalGeneration, BartTokenizer, AutoTokenizer, AutoModelForSeq2SeqLM
import fitz  # PyMuPDF
import textwrap
import difflib

app = Flask(__name__)
CORS(app)

# bart_model_name = "Falconsai/text_summarization"
# bart_model = BartForConditionalGeneration.from_pretrained(bart_model_name)
# bart_tokenizer = BartTokenizer.from_pretrained(bart_model_name)
# Load model directly
bart_tokenizer = AutoTokenizer.from_pretrained("Falconsai/text_summarization",use_auth_token = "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")
# bart_model = AutoModelForSeq2SeqLM.from_pretrained("Falconsai/text_summarization")

bart_model = BartForConditionalGeneration.from_pretrained(
    "Falconsai/text_summarization",
    use_auth_token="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"
)
question_model_name = "google/flan-t5-large"
question_tokenizer = AutoTokenizer.from_pretrained(question_model_name,use_auth_token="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")
question_model = AutoModelForSeq2SeqLM.from_pretrained(question_model_name,use_auth_token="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")


def extract_text_from_pdf(pdf_file):
    doc = fitz.open(stream=pdf_file.read(), filetype="pdf")
    text = ""
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        text += page.get_text()
    return text


def summarize_text(model, tokenizer, text, summary_length):
    inputs = tokenizer(text, return_tensors='pt', max_length=1024, truncation=True)
    summary_ids = model.generate(inputs['input_ids'], max_length=summary_length, min_length=summary_length // 2,
                                 length_penalty=2.0, num_beams=4, early_stopping=True)
    summary = tokenizer.decode(summary_ids[0], skip_special_tokens=True)
    return summary


def process_and_summarize_pdf(model, tokenizer, text_chunks, summary_type):
    summaries = []

    for chunk in text_chunks:
        if summary_type == "small":
            summary_length = min(max(50, len(chunk) * 30 // 100), 150)
        elif summary_type == "medium":
            summary_length = min(max(100, len(chunk) * 50 // 100), 300)
        else:
            summary_length = min(max(200, len(chunk) * 70 // 100), 600)

        summary = summarize_text(model, tokenizer, chunk, summary_length)
        summaries.append(summary)

    final_summary = ' '.join(summaries)
    return final_summary


def generate_questions(text_chunks, model, tokenizer):
    all_questions = []

    for chunk in text_chunks:
        prompt = f"Generate a question from the following content:\n{chunk}"
        inputs = tokenizer.encode(prompt, return_tensors="pt", max_length=1023, truncation=True)
        outputs = model.generate(
            inputs,
            max_length=100,
            num_beams=5,
            num_return_sequences=5,
            temperature=0.7,
            top_k=50,
            top_p=0.9,
            early_stopping=True
        )

        for output in outputs:
            question = tokenizer.decode(output, skip_special_tokens=True).strip()
            all_questions.append((question, chunk))

    filtered_questions = filter_similar_questions([q[0] for q in all_questions])
    final_question_contexts = [(q, ctx) for q, ctx in all_questions if q in filtered_questions]
    return final_question_contexts


def generate_answers(question_contexts, model, tokenizer):
    qa_pairs = []

    for question, context in question_contexts:
        prompt = f"Answer the following question based on the content:\nContext: {context}\nQuestion: {question}"
        inputs = tokenizer.encode(prompt, return_tensors="pt", max_length=1023, truncation=True)
        outputs = model.generate(
            inputs,
            max_length=100,
            num_beams=5,
            temperature=0.1,
            top_k=50,
            top_p=0.9,
            early_stopping=True
        )

        for output in outputs:
            answer = tokenizer.decode(output, skip_special_tokens=True).strip()
            qa_pairs.append((question, answer))

    return qa_pairs


def filter_similar_questions(questions, threshold=0.75):
    unique_questions = []
    for question in questions:
        if all(difflib.SequenceMatcher(None, question, q).ratio() < threshold for q in unique_questions):
            unique_questions.append(question)
    return unique_questions


@app.route('/api/summarize', methods=['POST'])
def summarize():
    try:
        pdf_file = request.files['file']
        summary_type = request.form.get('summary_type', 'medium')

        text = extract_text_from_pdf(pdf_file)
        text_chunks = textwrap.wrap(text, width=1024)

        summary = process_and_summarize_pdf(bart_model, bart_tokenizer, text_chunks, summary_type)

        return jsonify({'summary': summary})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/qa', methods=['POST'])
def generate_qa():
    try:
        pdf_file = request.files['file']

        text = extract_text_from_pdf(pdf_file)
        text_chunks = textwrap.wrap(text, width=1024)

        questions_with_contexts = generate_questions(text_chunks, question_model, question_tokenizer)
        qa_pairs = generate_answers(questions_with_contexts, question_model, question_tokenizer)

        return jsonify({'qa_pairs': qa_pairs})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)
