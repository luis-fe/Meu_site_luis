import { Link } from "react-router-dom";
import { ArrowRight, BookImage, BookOpen, Download } from "lucide-react";
import { APK_URL } from "../components/layout/Sidebar";
import "./pages.css";

export function Home() {
  return (
    <div className="page">
      <section className="hero">
        <p className="hero__eyebrow">Bem-vindo de volta</p>
        <h2 className="hero__title">Organize seus estudos de tecnologia em um só lugar.</h2>
        <p className="hero__text">Cadastre áreas, subáreas e guarde códigos e anotações na sua base de conhecimento.</p>
      </section>

      <div className="card-grid">
        <Link to="/estudos/base-conhecimento" className="nav-card">
          <span className="nav-card__icon"><BookOpen size={22} aria-hidden="true" /></span>
          <span className="nav-card__body">
            <span className="nav-card__title">Base de conhecimento</span>
            <span className="nav-card__text">Crie áreas, subáreas e registre conteúdos.</span>
          </span>
          <ArrowRight size={18} className="nav-card__arrow" aria-hidden="true" />
        </Link>
        <Link to="/estudos/hq-conhecimento" className="nav-card">
          <span className="nav-card__icon"><BookImage size={22} aria-hidden="true" /></span>
          <span className="nav-card__body">
            <span className="nav-card__title">HQ Conhecimento</span>
            <span className="nav-card__text">Fixe o conteúdo com histórias em quadrinhos.</span>
          </span>
          <ArrowRight size={18} className="nav-card__arrow" aria-hidden="true" />
        </Link>
        <a href={APK_URL} download className="nav-card">
          <span className="nav-card__icon nav-card__icon--dark"><Download size={22} aria-hidden="true" /></span>
          <span className="nav-card__body">
            <span className="nav-card__title">App Android</span>
            <span className="nav-card__text">Baixe o APK e instale no celular.</span>
          </span>
          <ArrowRight size={18} className="nav-card__arrow" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
