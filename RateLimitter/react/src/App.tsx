import { useState } from 'react'
import './App.css'

function App() {
  const [output, setOutput] = useState('');

  async function testApiCall() {
    try {
        setOutput('sending...');
        const res = await fetch('http://localhost:3000/api/data');
        const data = await res.json();
        
        if (res.status === 429) {
            setOutput(`rate limited - retry after ${data.retryAfter}ms`);
        } else {
            setOutput('success');
        }
    } catch (error) {
        setOutput('error - server down: ' + JSON.stringify(error));
    }
}
  return (
    <div>
      <h1>Rate Limiter Test</h1>
      <button onClick={testApiCall}>Send Request</button>
      <p>{output}</p>
    </div>
  )
}

export default App
