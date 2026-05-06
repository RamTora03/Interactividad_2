import React, { useState } from 'react';
import { motion } from 'motion/react';
import PhysicsCanvas3D from './PhysicsCanvas3D';

const COLORS = ['#FF4D00', '#FF6B00', '#E63E00', '#FF8533', '#FFFFFF'];

const VOWELS = ['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U', 'á', 'é', 'í', 'ó', 'ú', 'Á', 'É', 'Í', 'Ó', 'Ú'];

export default function App() {
  const year = new Date().getFullYear();
  const [vowelRotation, setVowelRotation] = useState(0);

  const handleNameClick = () => {
    setVowelRotation(prev => prev + 360);
  };

  const renderName = (name: string) => {
    return name.split('').map((char, index) => {
      const isVowel = VOWELS.includes(char);
      return (
        <motion.span
          key={index}
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ 
            delay: index * 0.05, 
            type: "spring", 
            stiffness: 100, 
            damping: 20 
          }}
          style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : 'normal' }}
        >
          <motion.span
            animate={{ rotateY: isVowel ? vowelRotation : 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            style={{ display: 'inline-block' }}
          >
            {char}
          </motion.span>
        </motion.span>
      );
    });
  };

  return (
    <div className="app-container">
      {/* Background layer */}
      <div id="canvas-bg">
        <PhysicsCanvas3D color={COLORS[0]} />
      </div>

      <header className="site-header" id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__content">
            <p className="hero__kicker">Hola mundo, soy</p>
            <h1 
              className="hero__title cursor-pointer perspective-1000" 
              id="hero-title"
              onClick={handleNameClick}
            >
              {renderName("Natalia Ramírez")}
            </h1>

            <p className="hero__tagline">Estudiante de Computación Creativa en Centro.</p>

            <p className="hero__bio">
              Tengo un profundo interés en el diseño digital, los sistemas interactivos y la animación digital, ámbitos en los que busco integrar tecnología y experiencia visual para crear propuestas innovadoras. Me motiva especialmente el desarrollo de videojuegos como una plataforma para la exploración creativa.
              {"\n\n"}
              Además, encuentro inspiración en la música, la estética del street art y en corrientes de estilo retro, elementos que procuro incorporar en mis proyectos para enriquecer su valor visual, conceptual y experiencial.
            </p>
          </div>

          <div className="hero__media">
            <img
              src="/profile.jpg"
              alt="Retrato de Natalia Ramírez"
              className="profile-image"
              width="320"
              height="320"
              loading="eager"
            />
          </div>
        </section>
      </header>

      <main>
        <section className="links" id="links" aria-label="Enlaces principales">
          <div className="links__grid">
            <article className="link-item">
              <a
                className="link-card"
                href="https://www.instagram.com/ram__tora/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
                <span className="link-card__meta">@ram__tora</span>
              </a>
            </article>

            <article className="link-item">
              <a
                className="link-card"
                href="https://open.spotify.com/user/ajz32pbqlegfzqv2jc0p95rqz"
                target="_blank"
                rel="noopener noreferrer"
              >
                Spotify
                <span className="link-card__meta">Playlists / música</span>
              </a>
            </article>

            <article className="link-item">
              <a
                className="link-card"
                href="mailto:nramirezc@centro.edu.mx"
              >
                Correo
                <span className="link-card__meta">nramirezc@centro.edu.mx</span>
              </a>
            </article>

            <article className="link-item">
              <a
                className="link-card"
                href="https://wa.me/525621464031"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
                <span className="link-card__meta">Mensaje directo</span>
              </a>
            </article>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© {year} Natalia Ramírez</p>
      </footer>
    </div>
  );
}
