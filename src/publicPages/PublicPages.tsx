import type { MouseEvent, ReactNode } from "react";
import type { Bahasa, Kelas } from "../types";
import Ikon, { type NamaIkon } from "../components/Ikon";
import Logo from "../components/Logo";
import { adminChat, business, siteOrigin } from "../config/business";
import { htmlLang, parentCopy, publicPaths } from "./copy";

const languageNames = { id: "Bahasa Indonesia", en: "English", zh: "繁體中文" };
const languageCodes = { id: "ID", en: "EN", zh: "繁中" };
const languages: Bahasa[] = ["id", "en", "zh"];
const subjectIcons: NamaIkon[] = ["pencil", "buku", "pesan", "labu"];

export function privacyHref(language: Bahasa) {
  const origin = typeof window !== "undefined" && window.location.protocol === "file:" ? siteOrigin : "";
  return origin + publicPaths[language] + "privacy/";
}

function activate(event: MouseEvent<HTMLAnchorElement>, action?: () => void) {
  if (!action || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  action();
}

function PublicHeader({ language, privacy, onLanguage }: { language: Bahasa; privacy?: boolean; onLanguage?: (lang: Bahasa) => void }) {
  return <header className="welcome-header parent-header">
    <a href={privacy ? publicPaths[language] : "#parent-title"} aria-label="Olympic Edu"><Logo /></a>
    <nav className="language-picker" aria-label={languageNames[language]}>
      <Ikon nama="bola" />
      {languages.map(lang => <a key={lang} href={publicPaths[lang] + (privacy ? "privacy/" : "")} lang={htmlLang[lang]}
        hrefLang={htmlLang[lang]} title={languageNames[lang]} aria-label={languageNames[lang]}
        aria-current={lang === language ? "page" : undefined}
        onClick={event => activate(event, onLanguage && (() => onLanguage(lang)))}>
        <span>{languageCodes[lang]}</span><span>{languageNames[lang]}</span>
      </a>)}
    </nav>
  </header>;
}

export function PackagePrices({ language }: { language: Bahasa }) {
  const c = parentCopy[language];
  if (!business.packages.length) return <p>{c.noPrices}</p>;
  return <ul className="parent-prices">{business.packages.map(pkg =>
    <li key={pkg.name[language]}><strong>{pkg.name[language]}</strong><span>{pkg.price[language]}</span></li>
  )}</ul>;
}

export function AdminLink({ language, message }: { language: Bahasa; message: string }) {
  const c = parentCopy[language];
  const url = adminChat(message);
  return url
    ? <a className="parent-contact" href={url} target="_blank" rel="noopener noreferrer"><Ikon nama="pesan" />{c.contact}</a>
    : <p className="parent-unavailable">{c.noContact}</p>;
}

interface LandingProps {
  language: Bahasa;
  grade?: Kelas;
  onGrade?: (grade: Kelas) => void;
  onLanguage?: (lang: Bahasa) => void;
  onTrial?: () => void;
  onLogin?: () => void;
  install?: ReactNode;
}

export function Landing({ language, grade = 1, onGrade, onLanguage, onTrial, onLogin, install }: LandingProps) {
  const c = parentCopy[language];
  return <div className="parent-page">
    <div className="parent-sky">
      <PublicHeader language={language} onLanguage={onLanguage} />
      <section className="parent-hero" aria-labelledby="parent-title">
        <div className="parent-hero-copy">
          <h1 id="parent-title">{c.headline}</h1>
          <p>{c.intro}</p>
          <div className="parent-actions">
            <a className="login-action trial" href="?start=trial" onClick={e => activate(e, onTrial)}><Ikon nama="roket" />{c.trial}</a>
            <a className="parent-login" href="#login" onClick={e => activate(e, onLogin)}>{c.login}</a>
            {install}
          </div>
          <a className="parent-jump" href="#packages">{c.plans}</a>
        </div>
        <div className="parent-bee" aria-hidden="true" />
      </section>
    </div>
    <main className="parent-body">
      <noscript><p className="parent-card">{c.noScript}</p></noscript>
      <section aria-labelledby="parent-subjects">
        <h2 id="parent-subjects">{c.subjects}</h2>
        <div className="parent-courses">
          {c.courses.map(([name, detail], i) => <article key={name} className="parent-card"><Ikon nama={subjectIcons[i]} /><h3>{name}</h3><p>{detail}</p></article>)}
        </div>
      </section>
      <div className="parent-pair">
        <section className="parent-card parent-sample">
          <h2>{c.sample}</h2><p className="sample-level">{c.sampleLevel}</p>
          <p className="sample-question">{c.sampleQuestion}</p>
          <svg className="mx-auto my-3 w-full max-w-sm" viewBox="0 0 328 80" aria-hidden="true">
            <rect x="1" y="1" width="183" height="78" rx="16" fill="#e1f4ff"/>
            <path d="M195 40h18m-9-9v18" fill="none" stroke="#284667" strokeWidth="5" strokeLinecap="round"/>
            <rect x="224" y="1" width="103" height="78" rx="16" fill="#d8f7ed"/>
            {Array.from({length:10},(_,i)=><g key={i} transform={"translate("+(i<7?16+i*23:242+(i-7)*26)+" 10) rotate(7 7 30)"}>
              <rect width="14" height="48" rx="3" fill={i<7?"#eeab23":"#15867a"}/>
              <rect width="14" height="9" rx="3" fill="#e96968"/>
              <path d="M0 8h14v5H0z" fill="#526984"/>
              <path d="M0 48h14L7 61Z" fill="#e4bd88"/>
              <path d="M4 55h6l-3 6Z" fill="#34475b"/>
              <path d="M4 15v30" stroke="#fff" strokeWidth="2" opacity=".52"/>
            </g>)}
          </svg>
          <details><summary>{c.answer}</summary><p>{c.solution}</p></details>
        </section>
        <section className="parent-card" id="packages">
          <h2>{c.plans}</h2>
          <PackagePrices language={language} />
          <label className="parent-grade">{c.gradeLabel}
            <select value={grade} disabled={!onGrade} onChange={e => onGrade?.(Number(e.target.value) as Kelas)}>
              {[1,2,3,4,5,6].map(k => <option key={k} value={k}>{c.grade(k)}</option>)}
            </select>
          </label>
          <AdminLink language={language} message={c.subscribeMessage(grade)} />
        </section>
      </div>
      <section className="parent-card parent-faq">
        <h2>{c.faq}</h2>
        {c.questions.map(([question, answer], i) => <details key={question}>
          <summary>{question}</summary><p>{i === 0 && <>{c.offer} </>}{i === 1 && !adminChat(c.accountMessage(grade)) ? c.accountHint + " " + c.noContact : answer}</p>
        </details>)}
      </section>
      <section className="parent-about"><h2>{c.operator}</h2><p>{business.operator[language] || c.operatorInfo(business.maintainer)}</p></section>
    </main>
    <footer className="parent-footer"><span>Olympic Edu</span><a href={privacyHref(language)}>{c.privacy}</a></footer>
  </div>;
}

export function Privacy({ language }: { language: Bahasa }) {
  const c = parentCopy[language];
  return <div className="parent-page">
    <div className="privacy-banner"><PublicHeader language={language} privacy /></div>
    <main className="parent-privacy parent-card">
      <h1>{c.privacyTitle}</h1>
      {c.privacySections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
      <a className="parent-jump" href={publicPaths[language]}>{c.back}</a>
    </main>
  </div>;
}
