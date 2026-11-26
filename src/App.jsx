import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PageMetadata from './components/PageMetadata';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Landing from './pages/Landing';
import UX from './pages/UX';
import About from './pages/About';
import Extras from './pages/Extras';
import Film from './pages/Film';
import MagickML from './pages/MagickML';
import Project89 from './pages/Project89';
import RawMagic from './pages/RawMagic';
import Proxim8 from './pages/Proxim8';
import './styles/global.css';

function App() {
  return (
    <Router>
      <PageMetadata />
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/ux" element={<UX />} />
          <Route path="/about" element={<About />} />
          <Route path="/extras" element={<Extras />} />
          <Route path="/film" element={<Film />} />
          <Route path="/film/:projectId" element={<Film />} />
          <Route path="/work/magick" element={<MagickML />} />
          <Route path="/work/project89" element={<Project89 />} />
          <Route path="/work/rawmagic" element={<RawMagic />} />
          <Route path="/work/proxim8" element={<Proxim8 />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
