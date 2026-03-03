import { useState } from 'react';
import axios from 'axios';

const Demo = () => {
  const [summary, setSummary] = useState('');
  const [qa, setQa] = useState('');
  const [file, setFile] = useState(null);
  const [copied, setCopied] = useState('');
  const [summaryLevel, setSummaryLevel] = useState('medium'); // Default to medium

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleSummarySubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('summary_type', summaryLevel); // Add summary level to formData

    try {
      const response = await axios.post('http://localhost:5000/api/summarize', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error uploading the file:', error);
    }
  };

  const handleQaSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:5000/api/qa', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setQa(response.data.qa_pairs);
    } catch (error) {
      console.error('Error uploading the file:', error);
    }
  };

  const handleCopy = (text) => {
    if (text) {
      setCopied(text);
      navigator.clipboard.writeText(text);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <section className="mt-16 w-full max-w-xl mx-auto">
      <div className="flex flex-col w-full gap-2">
        <form className="relative flex flex-col items-center gap-2" onSubmit={handleSummarySubmit}>
        <input
  type="file"
  onChange={handleFileChange}
  required
  className="file_input peer"
  style={{
    padding: '12px 20px',
    border: '1.5px solid #53bcd4',
    borderRadius: '8px',
    width: '100%',
    cursor: 'pointer',
    marginTop: '20px',
    backgroundColor: '#edfbfc',
    color: 'linear-gradient(to right, #53bcd4, #3182ce)',
    fontSize: '16px',
    fontWeight: '500',
    transition: 'border-color 0.3s, background-color 0.3s',
    boxSizing: 'border-box',
    outline: 'none',
  }}
  onFocus={(e) => e.target.style.borderColor = '#4682b4'}
  onBlur={(e) => e.target.style.borderColor = '#1E90FF'}
/>
          <div className="flex gap-4 mt-4" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '3vh'
          }}>
           <select
  value={summaryLevel}
  onChange={(e) => setSummaryLevel(e.target.value)}
  className="drop-down-menu"
>
  <option value="small">Abstract</option>
  <option value="medium">Summary</option>
  <option value="large">Article</option>
</select>
            <button
              type="submit"
              className="submit_btn"
            >
              Summarize
            </button>
            <button
              onClick={handleQaSubmit}
              className="submit_btn" 
            >
              Generate Q&A
            </button>
          </div>
        </form>
      </div>
      <div className="my-10 max-w-full flex justify-center items-center">
        {summary ? (
          <div className="flex flex-col gap-3">
            <h2 className="font-satoshi font-bold text-gray-600">
              PDF <span className="blue_gradient">Summary</span>
            </h2>
            <div className="summary_box font-inter font-medium text-sm">
              <p className="font-inter font-medium text-sm text-gray-700">
                {summary}
              </p>
            </div>
            <div className="copy_btn" onClick={() => handleCopy(summary)}>
              <img
                src={copied === summary ? "autosumm-app/src/assets/tick.svg" : "autosumm-app/src/assets/copy.svg"}
                alt="copy_icon"
                className="w-[40%] h-[40%] object-contain"
              />
            </div>
          </div>
        ) : (
          <p>No summary available.</p>
        )}
        {qa ? (
          <div className="flex flex-col gap-3">
            <h2 className="font-satoshi font-bold text-gray-600">
              PDF <span className="blue_gradient">Q&A</span>
            </h2>
            <div className="summary_box font-inter font-medium text-sm">
              {qa.map((qaPair, index) => (
                <div key={index}>
                  <p className="font-inter font-medium text-sm text-gray-700">
                    <strong>Q:</strong> {qaPair[0]}
                  </p>
                  <p className="font-inter font-medium text-sm text-gray-700">
                    <strong>A:</strong> {qaPair[1]}
                  </p>
                </div>
              ))}
            </div>
            <div className="copy_btn" onClick={() => handleCopy(qa.map(qaPair => `Q: ${qaPair[0]}\nA: ${qaPair[1]}`).join('\n\n'))}>
              <img
                src={copied === qa ? "autosumm-app/src/assets/tick.svg" : "autosumm-app/src/assets/copy.svg"}
                alt="copy_icon"
                className="w-[40%] h-[40%] object-contain"
              />
            </div>
          </div>
        ) : (
          <p>No Q&A available.</p>
        )}
      </div>
    </section>
  );
};

export default Demo;
