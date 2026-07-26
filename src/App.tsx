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
type Project = { id: number; name: string; description: string; technologies: string; link: string; start: string; end: string };
type Certification = { id: number; name: string; issuer: string; date: string; credential: string };
type Language = { id: number; name: string; proficiency: string };
type CustomSection = { id: number; title: string; description: string };
type ResumeData = {
  name: string; title: string; email: string; phone: string; location: string;
  website: string; summary: string; photo: string; experience: Experience[];
  education: Education[]; skills: string[]; projects: Project[];
  certifications: Certification[]; languages: Language[]; customSections: CustomSection[];
};

const templates = [
  { name: "Modern", color: "#b43a27" }, { name: "Professional", color: "#176b5b" },
  { name: "Minimal", color: "#1d2939" }, { name: "ATS Friendly", color: "#2563eb" },
  { name: "Engineer", color: "#0e7490" }, { name: "Creative", color: "#db2777" },
  { name: "Executive", color: "#854d0e" }, { name: "Elegant", color: "#7e22ce" },
];
const colors = ["#b43a27", "#2457d6", "#087f6d", "#9b6108", "#a92d40", "#16191f"];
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
  name: "Adam Isdaouene", title: "Senior Product Designer", email: "isdaouen@gmail.com",
  phone: "060000000", location: "Morocco", website: "advxm.space",
  summary: "Product designer with 7+ years of experience turning complex problems into elegant, human-centered experiences. Skilled at leading cross-functional teams from early discovery through polished execution.",
  photo: "",
  experience: [
    { id: 1, role: "Senior Product Designer", company: "Northstar Labs", location: "San Francisco, CA", start: "2022", end: "Present", description: "Led end-to-end design for a B2B analytics platform used by 40K+ teams. Increased activation by 32% through a redesigned onboarding experience." },
    { id: 2, role: "Product Designer", company: "Brightside", location: "Remote", start: "2019", end: "2022", description: "Built and scaled the company’s first design system. Partnered with product and engineering to ship 20+ customer-facing features." },
  ],
  education: [{ id: 1, degree: "BFA, Interaction Design", school: "California College of the Arts", start: "2015", end: "2019" }],
  skills: ["Product Strategy", "UI/UX Design", "Prototyping", "Design Systems", "User Research", "Figma"],
  projects: [{ id: 1, name: "Northstar Design System", description: "Created a scalable component library that reduced design-to-development time by 40%.", technologies: "Figma, Storybook, React", link: "northstar.design/system", start: "2023", end: "2024" }],
  certifications: [{ id: 1, name: "Google UX Design Professional", issuer: "Google", date: "2022", credential: "Credential ID UX-4821" }],
  languages: [{ id: 1, name: "English", proficiency: "Native" }, { id: 2, name: "Spanish", proficiency: "Advanced" }],
  customSections: [],
};

function Field({ label, value, onChange, wide, type = "text" }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean; type?: string }) {
  return <label className={wide ? "field wide" : "field"}><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} /></label>;
}

export default function Home() {
  const [data, setData] = useState<ResumeData>(() => {
    const stored = localStorage.getItem("cvxm-resume") ?? localStorage.getItem("folio-resume");
    if (!stored) return initialData;
    try {
      const parsed = JSON.parse(stored) as Partial<ResumeData>;
      return {
        ...initialData,
        ...parsed,
        name: parsed.name === "Alex Morgan" ? initialData.name : (parsed.name ?? initialData.name),
        email: parsed.email === "alex.morgan@email.com" ? initialData.email : (parsed.email ?? initialData.email),
        phone: parsed.phone === "+1 (415) 555-0132" ? initialData.phone : (parsed.phone ?? initialData.phone),
        location: parsed.location === "San Francisco, CA" ? initialData.location : (parsed.location ?? initialData.location),
        website: parsed.website === "alexmorgan.design" ? initialData.website : (parsed.website ?? initialData.website),
        projects: parsed.projects ?? initialData.projects,
        certifications: parsed.certifications ?? initialData.certifications,
        languages: parsed.languages ?? initialData.languages,
        customSections: parsed.customSections ?? [],
      };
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
  const [past, setPast] = useState<ResumeData[]>([]);
  const [future, setFuture] = useState<ResumeData[]>([]);
  const [pageSize, setPageSize] = useState<"A4" | "Letter">("A4");
  const [showMore, setShowMore] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem("cvxm-resume", JSON.stringify(data));
      setSaved(true);
    }, 700);
    return () => clearTimeout(timer);
  }, [data]);
  useEffect(() => {
    const sectionName = active.startsWith("custom-")
      ? "Custom Section"
      : sections.find(section => section.id === active)?.label ?? "CV Builder";
    document.title = active === "personal"
      ? "Free AI CV Maker & ATS Resume Builder | CVxm"
      : `${sectionName} Editor | CVxm Resume Builder`;
    document.querySelector('meta[name="description"]')?.setAttribute(
      "content",
      active === "personal"
        ? "Create a professional, ATS-friendly CV online with CVxm, the free AI CV maker with live preview, templates, autosave, and PDF export."
        : `Edit your ${sectionName.toLowerCase()} with CVxm's free online resume builder and see every change in a professional live preview.`,
    );
  }, [active]);

  const progress = useMemo(() => {
    const vals = [data.name, data.title, data.email, data.phone, data.summary, data.experience.length, data.education.length, data.skills.length, data.projects.length, data.languages.length];
    return Math.round(vals.filter(Boolean).length / vals.length * 100);
  }, [data]);
  const patch = (key: keyof ResumeData, value: unknown) => {
    setSaved(false);
    setPast(items => [...items.slice(-49), data]);
    setFuture([]);
    setData({ ...data, [key]: value });
  };
  const notify = (message: string) => { setToast(message); setTimeout(() => setToast(""), 2300); };
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return notify("Nothing to undo.");
    setPast(items => items.slice(0, -1));
    setFuture(items => [data, ...items].slice(0, 50));
    setData(previous);
    setSaved(false);
  };
  const redo = () => {
    const next = future[0];
    if (!next) return notify("Nothing to redo.");
    setFuture(items => items.slice(1));
    setPast(items => [...items.slice(-49), data]);
    setData(next);
    setSaved(false);
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${data.name.replace(/\s+/g, "_")}_Resume.json`;
    link.click();
    URL.revokeObjectURL(url);
    setShowMore(false);
    notify("Resume JSON exported.");
  };
  const importJson = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as ResumeData;
        setPast(items => [...items.slice(-49), data]);
        setFuture([]);
        setData({ ...initialData, ...imported });
        setSaved(false);
        notify("Resume imported successfully.");
      } catch {
        notify("That file is not a valid resume JSON.");
      }
    };
    reader.readAsText(file);
    setShowMore(false);
  };
  const enhanceSummary = () => {
    patch("summary", `${data.title} based in ${data.location}, focused on transforming complex challenges into clear, high-impact experiences. Brings a strong record of cross-functional collaboration, thoughtful execution, and measurable results.`);
    notify("Professional summary enhanced.");
  };
  const improveExperience = () => {
    if (!data.experience.length) return notify("Add an experience first.");
    const [first, ...rest] = data.experience;
    patch("experience", [{ ...first, description: `Led high-impact initiatives at ${first.company}, translating business goals into polished outcomes and delivering measurable improvements through close cross-functional collaboration.` }, ...rest]);
    notify("Your latest experience was strengthened.");
  };
  const suggestSkills = () => {
    const suggestions = ["Leadership", "Strategic Thinking", "Stakeholder Management"];
    patch("skills", [...data.skills, ...suggestions.filter(skill => !data.skills.includes(skill))]);
    notify("Three relevant skills were added.");
  };
  const addExperience = () => patch("experience", [...data.experience, { id: Date.now(), role: "New Position", company: "Company", location: "Location", start: "2024", end: "Present", description: "Describe your impact and achievements here." }]);
  const updateExperience = (id: number, key: keyof Experience, value: string) => patch("experience", data.experience.map(x => x.id === id ? { ...x, [key]: value } : x));
  const addCustomSection = () => {
    const section = { id: Date.now(), title: "Custom Section", description: "Add details that make your background unique." };
    patch("customSections", [...data.customSections, section]);
    setActive(`custom-${section.id}`);
  };
  const handlePhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => patch("photo", String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className={dark ? "app dark" : "app"} style={{ "--accent": accent } as React.CSSProperties}>
      <a className="skip-link" href="#cv-builder">Skip to CV builder</a>
      <header className="topbar">
        <div className="brand"><div className="brandmark"><FileText size={18}/></div><span>CVxm</span></div>
        <div className="doc-title"><button aria-label="Back to personal information" onClick={() => setActive("personal")}><ArrowLeft size={17}/></button><span>{data.name} — Resume</span><span className="saved"><Check size={12}/>{saved ? "Saved" : "Saving"}</span></div>
        <div className="header-actions">
          <button className="icon-btn" onClick={undo} aria-label="Undo" disabled={!past.length}><Undo2 size={17}/></button>
          <button className="icon-btn" onClick={redo} aria-label="Redo" disabled={!future.length}><Redo2 size={17}/></button>
          <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle color mode">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
          <button className="ghost" onClick={() => setShowTemplates(true)}><Palette size={16}/> Templates</button>
          <button className="primary" onClick={() => window.print()}><Download size={16}/> Export PDF</button>
          <button className="avatar" onClick={() => setActive("personal")} aria-label={`${data.name} profile`}>{data.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()}</button>
        </div>
      </header>

      <div className="mobile-tabs"><button className={mobileTab === "edit" ? "active" : ""} onClick={() => setMobileTab("edit")}>Information</button><button className={mobileTab === "preview" ? "active" : ""} onClick={() => setMobileTab("preview")}>Preview</button></div>

      <main className="workspace" id="cv-builder">
        <h1 className="sr-only">Free AI CV Maker and ATS Resume Builder</h1>
        <aside className={`sidebar ${mobileTab === "preview" ? "mobile-hidden" : ""}`}>
          <div className="completion"><div className="ring" style={{ "--p": `${progress * 3.6}deg` } as React.CSSProperties}><span>{progress}%</span></div><div><strong>Resume strength</strong><small>Looking great!</small></div></div>
          <div className="section-label">Resume sections</div>
          <nav aria-label="Resume editor sections">{sections.map(({ id, label, icon: Icon }) => <button key={id} className={active === id ? "active" : ""} onClick={() => setActive(id)} aria-current={active === id ? "step" : undefined}><GripVertical className="grip" size={14}/><Icon size={17}/><span>{label}</span><Check className="check" size={14}/></button>)}
            {data.customSections.map(section => <button key={section.id} className={active === `custom-${section.id}` ? "active" : ""} onClick={() => setActive(`custom-${section.id}`)}><GripVertical className="grip" size={14}/><FileText size={17}/><span>{section.title || "Custom Section"}</span><Check className="check" size={14}/></button>)}
          </nav>
          <button className="add-section" onClick={addCustomSection}><Plus size={16}/> Add custom section</button>
          <div className="tip"><div><Sparkles size={16}/><strong>AI Resume Coach</strong></div><p>Get personalized tips to make your resume stand out.</p><button onClick={() => notify("Your resume is clear, quantified, and ATS-ready.")}>Get suggestions <span>→</span></button></div>
        </aside>

        <section className={`editor ${mobileTab === "preview" ? "mobile-hidden" : ""}`}>
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
              {active === "personal" && <>
                <div className="editor-heading"><div><span>Step 1 of 7</span><h2>Personal information</h2><p>Start with the essentials. This is how employers will contact you.</p></div><button className="ai-button" onClick={enhanceSummary}><WandSparkles size={16}/> Enhance with AI</button></div>
                <div className="photo-row"><div className="photo">{data.photo ? <img src={data.photo} alt={`${data.name} profile photo in the CV editor`} decoding="async"/> : <CircleUserRound aria-hidden="true"/>}</div><div><strong>Profile photo</strong><p>JPG or PNG · Max 5MB</p><button onClick={() => fileRef.current?.click()}><Upload size={14}/> Upload photo</button><input ref={fileRef} hidden type="file" accept="image/*" aria-label="Choose a profile photo" onChange={e => handlePhoto(e.target.files?.[0])}/></div></div>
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
                <div className="editor-heading"><div><span>Step 2 of 7</span><h2>Work experience</h2><p>Show your impact with clear, measurable achievements.</p></div><button className="ai-button" onClick={improveExperience}><WandSparkles size={16}/> Improve writing</button></div>
                <div className="stack">{data.experience.map((x, index) => <div className="entry-card" key={x.id}><div className="entry-top"><div><span>{String(index + 1).padStart(2, "0")}</span><strong>{x.role}</strong><small>{x.company}</small></div><button onClick={() => patch("experience", data.experience.filter(e => e.id !== x.id))} aria-label="Delete experience"><Trash2 size={16}/></button></div><div className="form-grid"><Field label="Position" value={x.role} onChange={v => updateExperience(x.id, "role", v)}/><Field label="Company" value={x.company} onChange={v => updateExperience(x.id, "company", v)}/><Field label="Start date" value={x.start} onChange={v => updateExperience(x.id, "start", v)}/><Field label="End date" value={x.end} onChange={v => updateExperience(x.id, "end", v)}/><label className="field wide"><span>Description</span><textarea rows={4} value={x.description} onChange={e => updateExperience(x.id, "description", e.target.value)}/></label></div></div>)}</div>
                <button className="outline-add" onClick={addExperience}><Plus size={16}/> Add experience</button>
              </>}
              {active === "education" && <>
                <div className="editor-heading"><div><span>Step 3 of 7</span><h2>Education</h2><p>Add degrees, schools, and relevant study.</p></div></div>
                {data.education.map(x => <div className="entry-card" key={x.id}><div className="form-grid"><Field label="Degree" value={x.degree} onChange={v => patch("education", data.education.map(e => e.id === x.id ? {...e, degree:v}:e))}/><Field label="School" value={x.school} onChange={v => patch("education", data.education.map(e => e.id === x.id ? {...e, school:v}:e))}/><Field label="Start year" value={x.start} onChange={v => patch("education", data.education.map(e => e.id === x.id ? {...e, start:v}:e))}/><Field label="End year" value={x.end} onChange={v => patch("education", data.education.map(e => e.id === x.id ? {...e, end:v}:e))}/></div></div>)}
                <button className="outline-add" onClick={() => patch("education", [...data.education, {id:Date.now(), degree:"Degree", school:"School", start:"2020", end:"2024"}])}><Plus size={16}/> Add education</button>
              </>}
              {active === "skills" && <>
                <div className="editor-heading"><div><span>Step 4 of 7</span><h2>Skills</h2><p>Highlight tools and strengths relevant to your next role.</p></div><button className="ai-button" onClick={suggestSkills}><Sparkles size={16}/> Suggest skills</button></div>
                <div className="skill-editor">{data.skills.map(s => <span key={s}>{s}<button onClick={() => patch("skills", data.skills.filter(x => x !== s))}><X size={13}/></button></span>)}</div>
                <div className="skill-input"><input placeholder="Add a skill…" value={skillDraft} onChange={e => setSkillDraft(e.target.value)} onKeyDown={e => { if(e.key === "Enter" && skillDraft.trim()){patch("skills",[...data.skills, skillDraft.trim()]); setSkillDraft("");}}}/><button onClick={() => { if(skillDraft.trim()){patch("skills",[...data.skills, skillDraft.trim()]); setSkillDraft("");}}}><Plus size={17}/> Add</button></div>
              </>}
              {active === "projects" && <>
                <div className="editor-heading"><div><span>Step 5 of 7</span><h2>Projects</h2><p>Showcase work that demonstrates your skills and impact.</p></div></div>
                {data.projects.map((project, index) => <div className="entry-card" key={project.id}><div className="entry-top"><div><span>{String(index + 1).padStart(2, "0")}</span><strong>{project.name}</strong><small>{project.technologies}</small></div><button onClick={() => patch("projects", data.projects.filter(x => x.id !== project.id))} aria-label="Delete project"><Trash2 size={16}/></button></div><div className="form-grid"><Field label="Project name" value={project.name} onChange={v => patch("projects", data.projects.map(x => x.id === project.id ? {...x, name:v}:x))}/><Field label="Technologies" value={project.technologies} onChange={v => patch("projects", data.projects.map(x => x.id === project.id ? {...x, technologies:v}:x))}/><Field label="Project link" value={project.link} onChange={v => patch("projects", data.projects.map(x => x.id === project.id ? {...x, link:v}:x))}/><Field label="Start date" value={project.start} onChange={v => patch("projects", data.projects.map(x => x.id === project.id ? {...x, start:v}:x))}/><Field label="End date" value={project.end} onChange={v => patch("projects", data.projects.map(x => x.id === project.id ? {...x, end:v}:x))}/><label className="field wide"><span>Description</span><textarea rows={4} value={project.description} onChange={e => patch("projects", data.projects.map(x => x.id === project.id ? {...x, description:e.target.value}:x))}/></label></div></div>)}
                <button className="outline-add" onClick={() => patch("projects", [...data.projects, {id:Date.now(), name:"New Project", description:"Describe the problem, your solution, and the result.", technologies:"React, TypeScript", link:"", start:"2024", end:"Present"}])}><Plus size={16}/> Add project</button>
              </>}
              {active === "certifications" && <>
                <div className="editor-heading"><div><span>Step 6 of 7</span><h2>Certifications</h2><p>Add credentials that strengthen your professional profile.</p></div></div>
                {data.certifications.map((cert, index) => <div className="entry-card" key={cert.id}><div className="entry-top"><div><span>{String(index + 1).padStart(2, "0")}</span><strong>{cert.name}</strong><small>{cert.issuer}</small></div><button onClick={() => patch("certifications", data.certifications.filter(x => x.id !== cert.id))} aria-label="Delete certification"><Trash2 size={16}/></button></div><div className="form-grid"><Field label="Certification name" value={cert.name} onChange={v => patch("certifications", data.certifications.map(x => x.id === cert.id ? {...x, name:v}:x))}/><Field label="Issuing organization" value={cert.issuer} onChange={v => patch("certifications", data.certifications.map(x => x.id === cert.id ? {...x, issuer:v}:x))}/><Field label="Issue date" value={cert.date} onChange={v => patch("certifications", data.certifications.map(x => x.id === cert.id ? {...x, date:v}:x))}/><Field label="Credential ID or URL" value={cert.credential} onChange={v => patch("certifications", data.certifications.map(x => x.id === cert.id ? {...x, credential:v}:x))}/></div></div>)}
                <button className="outline-add" onClick={() => patch("certifications", [...data.certifications, {id:Date.now(), name:"New Certification", issuer:"Issuing organization", date:"2024", credential:""}])}><Plus size={16}/> Add certification</button>
              </>}
              {active === "languages" && <>
                <div className="editor-heading"><div><span>Step 7 of 7</span><h2>Languages</h2><p>Add the languages you speak and your proficiency level.</p></div></div>
                {data.languages.map((language, index) => <div className="entry-card" key={language.id}><div className="entry-top"><div><span>{String(index + 1).padStart(2, "0")}</span><strong>{language.name}</strong><small>{language.proficiency}</small></div><button onClick={() => patch("languages", data.languages.filter(x => x.id !== language.id))} aria-label="Delete language"><Trash2 size={16}/></button></div><div className="form-grid"><Field label="Language" value={language.name} onChange={v => patch("languages", data.languages.map(x => x.id === language.id ? {...x, name:v}:x))}/><label className="field"><span>Proficiency</span><select value={language.proficiency} onChange={e => patch("languages", data.languages.map(x => x.id === language.id ? {...x, proficiency:e.target.value}:x))}>{["Beginner","Intermediate","Advanced","Fluent","Native"].map(level => <option key={level}>{level}</option>)}</select></label></div></div>)}
                <button className="outline-add" onClick={() => patch("languages", [...data.languages, {id:Date.now(), name:"New Language", proficiency:"Intermediate"}])}><Plus size={16}/> Add language</button>
              </>}
              {active.startsWith("custom-") && (() => {
                const id = Number(active.replace("custom-", ""));
                const custom = data.customSections.find(x => x.id === id);
                if (!custom) return null;
                return <><div className="editor-heading"><div><span>Custom section</span><h2>{custom.title || "Custom Section"}</h2><p>Create a section tailored to your experience.</p></div><button className="ai-button danger" onClick={() => { patch("customSections", data.customSections.filter(x => x.id !== id)); setActive("personal"); }}><Trash2 size={15}/> Remove section</button></div><div className="entry-card"><div className="form-grid"><Field wide label="Section title" value={custom.title} onChange={v => patch("customSections", data.customSections.map(x => x.id === id ? {...x, title:v}:x))}/><label className="field wide"><span>Content</span><textarea rows={9} value={custom.description} onChange={e => patch("customSections", data.customSections.map(x => x.id === id ? {...x, description:e.target.value}:x))}/></label></div></div></>;
              })()}
            </motion.div>
          </AnimatePresence>
        </section>

        <section className={`preview-pane ${mobileTab === "edit" ? "mobile-hidden-preview" : ""}`}>
          <div className="preview-toolbar"><div><Eye size={15}/> Live preview</div><button className="page-select" onClick={() => setPageSize(size => size === "A4" ? "Letter" : "A4")} aria-label="Switch page size">{pageSize} <ChevronDown size={13}/></button><div className="more-wrap"><button onClick={() => setShowMore(open => !open)} aria-label="Resume options" aria-expanded={showMore}><MoreHorizontal size={18}/></button>{showMore && <div className="more-menu"><button onClick={exportJson}>Export JSON</button><button onClick={() => importRef.current?.click()}>Import JSON</button><button onClick={() => { if (window.confirm("Reset the resume to its original sample content?")) { setPast(items => [...items.slice(-49), data]); setFuture([]); setData(initialData); setSaved(false); setShowMore(false); notify("Resume reset."); } }}>Reset resume</button></div>}<input ref={importRef} hidden type="file" accept="application/json,.json" onChange={e => importJson(e.target.files?.[0])}/></div></div>
          <div className="paper-wrap">
            <article className={`resume-paper template-${template} ${pageSize === "Letter" ? "page-letter" : ""}`} id="resume">
              <header className="resume-header">
                {data.photo ? <img className="resume-photo" src={data.photo} alt={`${data.name} professional CV profile photo`} decoding="async"/> : <div className="initials" aria-label={`${data.name} initials`}>{data.name.split(" ").map(n => n[0]).join("").slice(0,2)}</div>}
                <div><h2>{data.name}</h2><h3>{data.title}</h3><div className="contact"><span>{data.email}</span><i/> <span>{data.phone}</span><i/> <span>{data.location}</span></div><div className="contact"><LinkIcon size={10}/><span>{data.website}</span></div></div>
              </header>
              <div className="resume-body">
                <section><h4>Profile</h4><p>{data.summary}</p></section>
                <section><h4>Experience</h4>{data.experience.map(x => <div className="resume-entry" key={x.id}><div className="timeline-dot"/><div><div className="resume-entry-head"><strong>{x.role}</strong><span>{x.start} — {x.end}</span></div><em>{x.company} · {x.location}</em><p>{x.description}</p></div></div>)}</section>
                <section><h4>Education</h4>{data.education.map(x => <div className="resume-entry compact" key={x.id}><div className="timeline-dot"/><div><div className="resume-entry-head"><strong>{x.degree}</strong><span>{x.start} — {x.end}</span></div><em>{x.school}</em></div></div>)}</section>
                <section><h4>Skills</h4><div className="resume-skills">{data.skills.map(s => <span key={s}>{s}</span>)}</div></section>
                {data.projects.length > 0 && <section><h4>Projects</h4>{data.projects.map(project => <div className="resume-entry" key={project.id}><div className="timeline-dot"/><div><div className="resume-entry-head"><strong>{project.name}</strong><span>{project.start} — {project.end}</span></div><em>{project.technologies}{project.link ? ` · ${project.link}` : ""}</em><p>{project.description}</p></div></div>)}</section>}
                {data.certifications.length > 0 && <section><h4>Certifications</h4>{data.certifications.map(cert => <div className="resume-entry compact" key={cert.id}><div className="timeline-dot"/><div><div className="resume-entry-head"><strong>{cert.name}</strong><span>{cert.date}</span></div><em>{cert.issuer}{cert.credential ? ` · ${cert.credential}` : ""}</em></div></div>)}</section>}
                {data.languages.length > 0 && <section><h4>Languages</h4><div className="language-list">{data.languages.map(language => <div key={language.id}><strong>{language.name}</strong><span>{language.proficiency}</span></div>)}</div></section>}
                {data.customSections.map(section => <section key={section.id}><h4>{section.title || "Custom Section"}</h4><p className="preserve-lines">{section.description}</p></section>)}
              </div>
            </article>
          </div>
          <div className="preview-footer"><span><Check size={13}/> All changes saved</span><span>1 / 1</span><span>100% <ChevronDown size={12}/></span></div>
        </section>
      </main>

      <AnimatePresence>{showTemplates && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowTemplates(false)}><motion.div className="template-modal" initial={{opacity:0, y:20, scale:.98}} animate={{opacity:1,y:0,scale:1}} onClick={e => e.stopPropagation()}><div className="modal-head"><div><span>DESIGN STUDIO</span><h2>Choose your style</h2><p>Every template is ATS-friendly and ready to export.</p></div><button onClick={() => setShowTemplates(false)}><X/></button></div><div className="template-grid">{templates.map((t,i) => <button key={t.name} className={template === i ? "selected" : ""} onClick={() => {setTemplate(i); setAccent(t.color);}}><div className="template-thumb" style={{"--tc":t.color} as React.CSSProperties}><b/><i/><i/><i/></div><span>{t.name}</span>{template === i && <Check size={15}/>}</button>)}</div><div className="color-row"><strong>Accent color</strong>{colors.map(c => <button key={c} aria-label={`Choose ${c}`} className={accent===c?"selected":""} style={{background:c}} onClick={() => setAccent(c)}/>)}</div><button className="primary apply" onClick={() => setShowTemplates(false)}>Apply design</button></motion.div></motion.div>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}><Sparkles size={16}/>{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}
