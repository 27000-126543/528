import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard';
import Runners from '@/pages/Runners';
import Medical from '@/pages/Medical';
import Supply from '@/pages/Supply';
import Traffic from '@/pages/Traffic';
import Media from '@/pages/Media';
import Emergency from '@/pages/Emergency';
import Reports from '@/pages/Reports';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/runners" element={<Runners />} />
        <Route path="/medical" element={<Medical />} />
        <Route path="/supply" element={<Supply />} />
        <Route path="/traffic" element={<Traffic />} />
        <Route path="/media" element={<Media />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Router>
  );
}
