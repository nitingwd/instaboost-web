import React, { useState } from 'react';
import './App.css';

function App() {
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');

  const generateContent = () => {
    setCaption('Boost your Insta game!');
    setHashtags('#instaboost #viral #content #socialgrowth');
  };

  return (
    <div className="container">
      <h1>🚀 InstaBoost</h1>
      <p>Generate viral captions and hashtags instantly.</p>

      <button onClick={generateContent}>Generate Caption & Hashtags</button>

      {caption && (
        <div className="output">
          <h3>Caption:</h3>
          <p>{caption}</p>
          <h3>Hashtags:</h3>
          <p>{hashtags}</p>
        </div>
      )}

      <footer>
        <a
          href="https://nitingwd.github.io/instaboost-privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy
        </a>
      </footer>
    </div>
  );
}

export default App;
