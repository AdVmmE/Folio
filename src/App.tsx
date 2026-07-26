import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, Award, BriefcaseBusiness, Check, ChevronDown, CircleUserRound,
  Download, Eye, FileText, GraduationCap, GripVertical, Languages, LayoutGrid,
  Link as LinkIcon, Moon, MoreHorizontal, Palette, Plus, Redo2, Sparkles,
  Sun, Trash2, Undo2, Upload, WandSparkles, X, Zap,
} from "lucide-react";

type Experience = { id: number; role: string; company: string; location: string; start: string; end: string; description: string };
type Education = { id: number; degree: string; school: string; start: string; end: string };
type ResumeData = {
  name: string; title: string; email: string; phone: string; location: string;
  website: string; summary: string; photo: string; experience: Experience[];
  education: Education[]; skills: string[];
};

const templates = [
  { name: "Modern", color: "#7058f5" }, { name: "Professional", color: "#176b5b" },
  { name: "Minimal", color: "#1d2939" }, { name: "ATS Friendly", color: "#2563eb" },
  { name: "Engineer", color: "#0e7490" }, { name: "Creative", color: "#db2777" },
  { name: "Executive", color: "#854d0e" }, { name: "Elegant", color: "#7e22ce" },
];
const colors = ["#7058f5", "#2563eb", "#0f8a72", "#e46a3a", "#dc3545", "#171717"];
const sections = [
  { id: "personal", label: "Personal Information", icon: CircleUserRound },
  { id: "experience", label: "Work Experience", icon: BriefcaseBusiness },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Zap },
  { id: "projects", label: "Projects", icon: LayoutGrid },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "languages", label: "Languages", icon: Languages },
];
const initialData: ResumeData = {
  name: "Alex Morgan", title: "Senior Product Designer", email: "alex.morgan@email.com",
  phone: "+1 (415) 555-0132", location: "San Francisco, CA", website: "alexmorgan.design",
  summary: "Product designer with 7+ years of experience turning complex problems into elegant, human-centered experiences. Skilled at leading cross-functional teams from early discovery through polished execution.",
  photo: "",
  experience: [
    { id: 1, role: "Senior Product Designer", company: "Northstar Labs", location: "San Francisco, CA", start: "2022", end: "Present", description: "Led end-to-end design for a B2B analytics platform used by 40K+ teams. Increased activation by 32% through a redesigned onboarding experience." },
    { id: 2, role: "Product Designer", company: "Brightside", location: "Remote", start: "2019", end: "2022", description: "Built and scaled the company’s first design system. Partnered with product and engineering to ship 20+ customer-facing features." },
  ],
  education: [{ id: 1, degree: "BFA, Interaction Design", school: "California College of the Arts", start: "2015", end: "2019" }],
  skills: ["Product Strategy", "UI/UX Design", "Prototyping", "Design Systems", "User Research", "Figma"],
};

function Field({ label, value, onChange, wide, type = "text" }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean; type?: string }) {
  return <label className={wide ? "field wide" : "field"}><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} /></label>;
}

export default function Home() {
  const [data, setData] = useState<ResumeData>(() => {
    const stored = localStorage.getItem("folio-resume");
    if (!stored) return initialData;
    try {
      return JSON.parse(stored) as ResumeData;
    } catch {
      return initialData;
    }
  });
  const [active, setActive] = useState("personal");
  const [template, setTemplate] = useState(0);
  const [accent, setAccent] = useState(colors[0]);
  const [dark, setDark] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [toast, setToast] = useState("");
  const [saved, setSaved] = useState(true);
  const [skillDraft, setSkillDraft] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem("folio-resume", JSON.stringify(data));
      setSaved(true);
    }, 700);
    return () => clearTimeout(timer);
  }, [data]);

  const progress = useMemo(() => {
    const vals = [data.name, data.title, data.email, data.phone, data.summary, data.experience.length, data.education.length, data.skills.length];
    return Math.round(vals.filter(Boolean).length / vals.length * 100);
  }, [data]);
  const patch = (key: keyof ResumeData, value: unknown) => {
    setSaved(false);
    setData(d => ({ ...d, [key]: value }));
  };
  const notify = (message: string) => { setToast(message); setTimeout(() => setToast(""), 2300); };
  const addExperience = () => patch("experience", [...data.experience, { id: Date.now(), role: "New Position", company: "Company", location: "Location", start: "2024", end: "Present", description: "Describe your impact and achievements here." }]);
  const updateExperience = (id: number, key: keyof Experience, value: string) => patch("experience", data.experience.map(x => x.id === id ? { ...x, [key]: value } : x));
  const handlePhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => patch("photo", String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <main className={dark ? "app dark" : "app"} style={{ "--accent": accent } as React.CSSProperties}>
      <header className="topbar">
        <div className="brand"><div className="brandmark"><FileText size={18}/></div><span>Folio</span></div>
        <div className="doc-title"><button aria-label="Back"><ArrowLeft size={17}/></button><span>Alex Morgan — Resume</span><span className="saved"><Check size={12}/>{saved ? "Saved" : "Saving"}</span></div>
        <div className="header-actions">
          <button className="icon-btn" aria-label="Undo"><Undo2 size={17}/></button>
          <button className="icon-btn" aria-label="Redo"><Redo2 size={17}/></button>
          <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle color mode">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
          <button className="ghost" onClick={() => setShowTemplates(true)}><Palette size={16}/> Templates</button>
          <button className="primary" onClick={() => window.print()}><Download size={16}/> Export PDF</button>
          <button className="avatar">AM</button>
        </div>
      </header>

      <div className="mobile-tabs"><button className={mobileTab === "edit" ? "active" : ""} onClick={() => setMobileTab("edit")}>Information</button><button className={mobileTab === "preview" ? "active" : ""} onClick={() => setMobileTab("preview")}>Preview</button></div>

      <div className="workspace">
        <aside className={`sidebar ${mobileTab === "preview" ? "mobile-hidden" : ""}`}>
          <div className="completion"><div className="ring" style={{ "--p": `${progress * 3.6}deg` } as React.CSSProperties}><span>{progress}%</span></div><div><strong>Resume strength</strong><small>Looking great!</small></div></div>
          <div className="section-label">Resume sections</div>
          <nav>{sections.map(({ id, label, icon: Icon }, i) => <button key={id} className={active === id ? "active" : ""} onClick={() => setActive(id)}><GripVertical className="grip" size={14}/><Icon size={17}/><span>{label}</span>{i < 4 && <Check className="check" size={14}/>}</button>)}</nav>
          <button className="add-section"><Plus size={16}/> Add custom section</button>
          <div className="tip"><div><Sparkles size={16}/><strong>AI Resume Coach</strong></div><p>Get personalized tips to make your resume stand out.</p><button onClick={() => notify("Your resume is clear, quantified, and ATS-ready.")}>Get suggestions <span>→</span></button></div>
        </aside>

        <section className={`editor ${mobileTab === "preview" ? "mobile-hidden" : ""}`}>
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
              {active === "personal" && <>
                <div className="editor-heading"><div><span>Step 1 of 7</span><h1>Personal information</h1><p>Start with the essentials. This is how employers will contact you.</p></div><button className="ai-button" onClick={() => notify("Summary enhanced with stronger action language.")}><WandSparkles size={16}/> Enhance with AI</button></div>
                <div className="photo-row"><div className="photo">{data.photo ? <img src={data.photo} alt="Profile"/> : <CircleUserRound/>}</div><div><strong>Profile photo</strong><p>JPG or PNG · Max 5MB</p><button onClick={() => fileRef.current?.click()}><Upload size={14}/> Upload photo</button><input ref={fileRef} hidden type="file" accept="image/*" onChange={e => handlePhoto(e.target.files?.[0])}/></div></div>
                <div className="form-grid">
                  <Field label="Full name" value={data.name} onChange={v => patch("name", v)}/>
                  <Field label="Job title" value={data.title} onChange={v => patch("title", v)}/>
                  <Field label="Email address" type="email" value={data.email} onChange={v => patch("email", v)}/>
                  <Field label="Phone number" value={data.phone} onChange={v => patch("phone", v)}/>
                  <Field label="Location" value={data.location} onChange={v => patch("location", v)}/>
                  <Field label="Portfolio website" value={data.website} onChange={v => patch("website", v)}/>
                  <label className="field wide"><span>Professional summary</span><textarea value={data.summary} onChange={e => patch("summary", e.target.value)} rows={5}/><small>{data.summary.length}/500</small></label>
                </div>
              </>}
              {active === "experience" && <>
                <div className="editor-heading"><div><span>Step 2 of 7</span><h1>Work experience</h1><p>Show your impact with clear, measurable achievements.</p></div><button className="ai-button" onClick={() => notify("Experience bullets strengthened.")}><WandSparkles size={16}/> Improve writing</button></div>
                <div className="stack">{data.experience.map((x, index) => <div className="entry-card" key={x.id}><div className="entry-top"><div><span>{String(index + 1).padStart(2, "0")}</span><strong>{x.role}</strong><small>{x.company}</small></div><button onClick={() => patch("experience", data.experience.filter(e => e.id !== x.id))} aria-label="Delete experience"><Trash2 size={16}/></button></div><div className="form-grid"><Field label="Position" value={x.role} onChange={v => updateExperience(x.id, "role", v)}/><Field label="Company" value={x.company} onChange={v => updateExperience(x.id, "company", v)}/><Field label="Start date" value={x.start} onChange={v => updateExperience(x.id, "start", v)}/><Field label="End date" value={x.end} onChange={v => updateExperience(x.id, "end", v)}/><label className="field wide"><span>Description</span><textarea rows={4} value={x.description} onChange={e => updateExperience(x.id, "description", e.target.value)}/></label></div></div>)}</div>
                <button className="outline-add" onClick={addExperience}><Plus size={16}/> Add experience</button>
              </>}
              {active === "education" && <>
                <div className="editor-heading"><div><span>Step 3 of 7</span><h1>Education</h1><p>Add degrees, schools, and relevant study.</p></div></div>
                {data.education.map(x => <div className="entry-card" key={x.id}><div className="form-grid"><Field label="Degree" value={x.degree} onChange={v => patch("education", data.education.map(e => e.id === x.id ? {...e, degree:v}:e))}/><Field label="School" value={x.school} onChange={v => patch("education", data.education.map(e => e.id === x.id ? {...e, school:v}:e))}/><Field label="Start year" value={x.start} onChange={() => {}}/><Field label="End year" value={x.end} onChange={() => {}}/></div></div>)}
                <button className="outline-add" onClick={() => patch("education", [...data.education, {id:Date.now(), degree:"Degree", school:"School", start:"2020", end:"2024"}])}><Plus size={16}/> Add education</button>
              </>}
              {active === "skills" && <>
                <div className="editor-heading"><div><span>Step 4 of 7</span><h1>Skills</h1><p>Highlight tools and strengths relevant to your next role.</p></div><button className="ai-button" onClick={() => notify("Suggested: Workshop Facilitation, Data Analysis, Leadership")}><Sparkles size={16}/> Suggest skills</button></div>
                <div className="skill-editor">{data.skills.map(s => <span key={s}>{s}<button onClick={() => patch("skills", data.skills.filter(x => x !== s))}><X size={13}/></button></span>)}</div>
                <div className="skill-input"><input placeholder="Add a skill…" value={skillDraft} onChange={e => setSkillDraft(e.target.value)} onKeyDown={e => { if(e.key === "Enter" && skillDraft.trim()){patch("skills",[...data.skills, skillDraft.trim()]); setSkillDraft("");}}}/><button onClick={() => { if(skillDraft.trim()){patch("skills",[...data.skills, skillDraft.trim()]); setSkillDraft("");}}}><Plus size={17}/> Add</button></div>
              </>}
              {!["personal","experience","education","skills"].includes(active) && <div className="empty-editor"><div><Plus size={24}/></div><h1>{sections.find(s => s.id === active)?.label}</h1><p>Add this optional section to make your resume even more complete.</p><button className="primary" onClick={() => notify("Section added and ready to edit.")}>Add first entry</button></div>}
            </motion.div>
          </AnimatePresence>
        </section>

        <section className={`preview-pane ${mobileTab === "edit" ? "mobile-hidden-preview" : ""}`}>
          <div className="preview-toolbar"><div><Eye size={15}/> Live preview</div><div className="page-select">A4 <ChevronDown size={13}/></div><button aria-label="More options"><MoreHorizontal size={18}/></button></div>
          <div className="paper-wrap">
            <article className={`resume-paper template-${template}`} id="resume">
              <header className="resume-header">
                {data.photo ? <img className="resume-photo" src={data.photo} alt="Profile"/> : <div className="initials">{data.name.split(" ").map(n => n[0]).join("").slice(0,2)}</div>}
                <div><h2>{data.name}</h2><h3>{data.title}</h3><div className="contact"><span>{data.email}</span><i/> <span>{data.phone}</span><i/> <span>{data.location}</span></div><div className="contact"><LinkIcon size={10}/><span>{data.website}</span></div></div>
              </header>
              <div className="resume-body">
                <section><h4>Profile</h4><p>{data.summary}</p></section>
                <section><h4>Experience</h4>{data.experience.map(x => <div className="resume-entry" key={x.id}><div className="timeline-dot"/><div><div className="resume-entry-head"><strong>{x.role}</strong><span>{x.start} — {x.end}</span></div><em>{x.company} · {x.location}</em><p>{x.description}</p></div></div>)}</section>
                <section><h4>Education</h4>{data.education.map(x => <div className="resume-entry compact" key={x.id}><div className="timeline-dot"/><div><div className="resume-entry-head"><strong>{x.degree}</strong><span>{x.start} — {x.end}</span></div><em>{x.school}</em></div></div>)}</section>
                <section><h4>Skills</h4><div className="resume-skills">{data.skills.map(s => <span key={s}>{s}</span>)}</div></section>
              </div>
            </article>
          </div>
          <div className="preview-footer"><span><Check size={13}/> All changes saved</span><span>1 / 1</span><span>100% <ChevronDown size={12}/></span></div>
        </section>
      </div>

      <AnimatePresence>{showTemplates && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowTemplates(false)}><motion.div className="template-modal" initial={{opacity:0, y:20, scale:.98}} animate={{opacity:1,y:0,scale:1}} onClick={e => e.stopPropagation()}><div className="modal-head"><div><span>DESIGN STUDIO</span><h2>Choose your style</h2><p>Every template is ATS-friendly and ready to export.</p></div><button onClick={() => setShowTemplates(false)}><X/></button></div><div className="template-grid">{templates.map((t,i) => <button key={t.name} className={template === i ? "selected" : ""} onClick={() => {setTemplate(i); setAccent(t.color);}}><div className="template-thumb" style={{"--tc":t.color} as React.CSSProperties}><b/><i/><i/><i/></div><span>{t.name}</span>{template === i && <Check size={15}/>}</button>)}</div><div className="color-row"><strong>Accent color</strong>{colors.map(c => <button key={c} aria-label={`Choose ${c}`} className={accent===c?"selected":""} style={{background:c}} onClick={() => setAccent(c)}/>)}</div><button className="primary apply" onClick={() => setShowTemplates(false)}>Apply design</button></motion.div></motion.div>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}><Sparkles size={16}/>{toast}</motion.div>}</AnimatePresence>
    </main>
  );
}
