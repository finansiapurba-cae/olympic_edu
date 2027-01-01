import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import type { Bahasa, Kelas } from "../types";
import Ikon, { type NamaIkon } from "../components/Ikon";
import Logo from "../components/Logo";
import { adminChat, business, siteOrigin } from "../config/business";
import { htmlLang, parentCopy, publicPaths } from "./copy";

import { trialGrades, trialQuery, trialSubjects, type TrialSamples, type TrialSubject } from "./trial";
import { TrialPreview, trialLabels } from "./TrialPreview";

declare const __OLYMPIC_TRIAL_SAMPLES__: TrialSamples;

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
  onTrial?: (grade: Kelas, subject: TrialSubject) => void;
  previews?: TrialSamples;
  onLogin?: () => void;
  install?: ReactNode;
}

export function Landing({ language, grade: controlledGrade, onGrade, onLanguage, onTrial, onLogin, previews, install }: LandingProps) {
  const c = parentCopy[language];
  const [localGrade, setLocalGrade] = useState<Kelas>(1);
  const grade = controlledGrade ?? localGrade;
  const [subject, setSubject] = useState<TrialSubject>("mtk");
  const chooseGrade = onGrade ?? setLocalGrade;
  const labels = trialLabels[language];
  const names = { mtk: c.courses[0][0], eng: c.courses[1][0], zh: c.courses[2][0], bio: labels.science };
  const hasPackages = business.packages.length > 0;
  const chat = adminChat(c.accountMessage(grade));
  const sample = (previews ?? __OLYMPIC_TRIAL_SAMPLES__)[grade][subject];
  return <div className="parent-page">
    <div className="parent-sky">
      <PublicHeader language={language} onLanguage={onLanguage} />
      <section className="parent-hero" aria-labelledby="parent-title">
        <div className="parent-hero-copy">
          <h1 id="parent-title">{c.headline}</h1>
          <p>{c.intro}</p>
          <form method="get" className="trial-entry" onSubmit={event => {
            if (onTrial) { event.preventDefault(); onTrial(grade, subject); }
          }}>
            <input type="hidden" name="start" value="trial"/>
            <div className="trial-fields">
              <label>{c.gradeLabel}
                <select name="grade" value={grade} onChange={e => chooseGrade(Number(e.target.value) as Kelas)}>
                  {trialGrades.map(k => <option key={k} value={k}>{c.grade(k)}</option>)}
                </select>
              </label>
              <label>{labels.subject}
                <select name="subject" value={subject} onChange={e => setSubject(e.target.value as TrialSubject)}>
                  {trialSubjects.map(s => <option key={s} value={s}>{names[s]}</option>)}
                </select>
              </label>
            </div>
            <p className="trial-included">{labels.free}</p>
            <div className="parent-actions">
              <button className="login-action trial" type="submit"><Ikon nama="roket" />{c.trial}</button>
              <a className="parent-login" href="#trial-preview">{c.sample}</a>
            </div>
          </form>
          <div className="trial-account">
            <a className="parent-login" href="#login" onClick={e => activate(e, onLogin)}>{c.login}</a>
            {install}
          </div>
          {hasPackages && <a className="parent-jump" href="#packages">{c.plans}</a>}
        </div>
        <div className="parent-bee" aria-hidden="true" />
      </section>
    </div>
    <main className="parent-body">
      <noscript><p className="parent-card">{c.noScript}</p></noscript>
      <div className="parent-pair" id={hasPackages ? undefined : "packages"}>
        <TrialPreview key={sample.id + language} sample={sample} grade={grade} language={language} subjectLabel={names[subject]}/>
        <section className="parent-card free-lesson" id="free-today" aria-labelledby="free-today-heading">
          <h2 id="free-today-heading">{c.freeToday}</h2>
          <p>{c.grade(grade)} · {names[subject]}</p>
          <p><strong>{c.firstTopic}</strong> · {sample.topic[language]}</p>
          <a className="parent-contact" href={publicPaths[language] + trialQuery(grade, subject)}
            onClick={event => activate(event, onTrial && (() => onTrial(grade, subject)))}>
            <Ikon nama="roket" />{c.startLesson}
          </a>
        </section>
      </div>
      {(hasPackages || chat) && <section className="parent-card" id={hasPackages ? "packages" : "contact"}>
        <h2>{hasPackages ? c.plans : c.contact}</h2>
        {hasPackages && <PackagePrices language={language} />}
        {chat && <AdminLink language={language} message={c.subscribeMessage(grade)} />}
      </section>}
      <section aria-labelledby="parent-subjects">
        <h2 id="parent-subjects">{c.subjects}</h2>
        <div className="parent-courses">
          {c.courses.map(([name, detail], i) => <article key={name} className="parent-card"><Ikon nama={subjectIcons[i]} /><h3>{name}</h3><p>{detail}</p></article>)}
        </div>
      </section>
      <section className="parent-card parent-faq">
        <h2>{c.faq}</h2>
        {c.questions.map(([question, answer], i) => <details key={question}>
          <summary>{question}</summary><p>{i === 0 && <>{c.offer} </>}{i === 1 && !chat ? c.trialAccountHelp : answer}</p>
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
