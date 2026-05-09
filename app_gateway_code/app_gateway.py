from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import uuid

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

JOB_QUEUE_DIR = "/app/job_queue"


@app.route('/api/run_r_script', methods=['POST'])
def run_r_script():
    data = request.get_json(silent=True)
    if not data or not data.get('r_code'):
        return jsonify({"error": "Missing 'r_code' in request body."}), 400

    job_id = str(uuid.uuid4())
    job_dir = os.path.join(JOB_QUEUE_DIR, job_id)
    os.makedirs(job_dir, exist_ok=True)
    with open(os.path.join(job_dir, "job_request.r"), 'w') as f:
        f.write(data['r_code'])
    return jsonify({"job_id": job_id}), 202


@app.route('/api/get_job_status/<job_id>', methods=['GET'])
def get_job_status(job_id):
    job_dir = os.path.join(JOB_QUEUE_DIR, job_id)
    result_file = os.path.join(job_dir, "result.txt")
    request_file = os.path.join(job_dir, "job_request.r")

    if not os.path.exists(request_file):
        return jsonify({"error": "Job not found."}), 404

    if not os.path.exists(result_file):
        return jsonify({"status": "pending"}), 202

    with open(result_file, 'r') as f:
        result = f.read()

    plot_file = os.path.join(job_dir, "plot.png")
    has_plot = os.path.exists(plot_file) and os.path.getsize(plot_file) > 500

    return jsonify({"status": "completed", "output": result, "has_plot": has_plot}), 200


@app.route('/api/get_job_plot/<job_id>', methods=['GET'])
def get_job_plot(job_id):
    plot_file = os.path.join(JOB_QUEUE_DIR, job_id, "plot.png")
    if not os.path.exists(plot_file) or os.path.getsize(plot_file) < 500:
        return jsonify({"error": "No plot available for this job."}), 404
    return send_file(plot_file, mimetype='image/png')


if __name__ == '__main__':
    os.makedirs(JOB_QUEUE_DIR, exist_ok=True)
    app.run(host='0.0.0.0', port=5000)
