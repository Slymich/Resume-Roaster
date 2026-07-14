import React, { useState, useEffect, useRef } from "react";
import { 
  Flame, 
  Sparkles, 
  UploadCloud, 
  Briefcase, 
  FileText, 
  AlertCircle, 
  ArrowRight, 
  RefreshCw, 
  Lightbulb, 
  Skull, 
  TrendingUp, 
  CornerDownRight, 
  Check, 
  Copy,
  ChevronRight,
  Info,
  Gauge,
  Zap,
  Award,
  Terminal,
  History,
  TrendingDown,
  Sliders,
  FileDown
} from "lucide-react";
import { SAMPLE_RESUMES } from "./data";
import { RoastResponse, TailorResponse, CoverLetterResponse } from "./types";
import { jsPDF } from "jspdf";

export default function App() {
  const [activeTab, setActiveTab] = useState<"oven" | "firepit">("oven");
  const [resumeText, setResumeText] = useState("");
  const [roastStyle, setRoastStyle] = useState<"balanced" | "extra-crispy" | "constructive">("balanced");
  const [recruiterPersona, setRecruiterPersona] = useState<"exhausted-recruiter" | "crypto-vc" | "corporate-boomer" | "passive-hr">("exhausted-recruiter");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [roastResult, setRoastResult] = useState<RoastResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [resumesCooked, setResumesCooked] = useState(1402);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Post-Roast features state
  const [resultSubTab, setResultSubTab] = useState<"diagnosis" | "tailor" | "cover-letter">("diagnosis");
  const [jobDescription, setJobDescription] = useState("");
  const [coverLetterTone, setCoverLetterTone] = useState(50);
  const [tailorLoading, setTailorLoading] = useState(false);
  const [coverLetterLoading, setCoverLetterLoading] = useState(false);
  const [tailorResult, setTailorResult] = useState<TailorResponse | null>(null);
  const [coverLetterResult, setCoverLetterResult] = useState<CoverLetterResponse | null>(null);
  const [tailorError, setTailorError] = useState<string | null>(null);
  const [coverLetterError, setCoverLetterError] = useState<string | null>(null);
  const [copiedTailor, setCopiedTailor] = useState(false);
  const [copiedCoverLetter, setCopiedCoverLetter] = useState(false);


  // Buzzword burner interactive state
  const [burningBuzzword, setBurningBuzzword] = useState<string | null>(null);
  const [burnProgress, setBurnProgress] = useState(0);
  const [burnedCount, setBurnedCount] = useState(48290);

  const loadingMessages = [
    "Preheating the corporate oven...",
    "Decoding empty agile buzzwords...",
    "Sifting through 'synergistic alignments'...",
    "Measuring excessive font padding...",
    "Translating 'highly motivated self-starter' to 'needs coffee'...",
    "Consulting the ghost of high-tech recruiters...",
    "Placing your hopes and dreams on a charcoal grill...",
    "Finalizing the crispiness index..."
  ];

  const BUZZWORDS = [
    "Paradigm Shift",
    "Synergy Orchestrator",
    "Customer-Centric Focus",
    "Leverage Digital Ecosystems",
    "Disruptive Thought Leader",
    "Value Stream Enabler",
    "Agile Growth Hacker",
    "Actionable Bandwidth"
  ];

  // Tick the resumes cooked count occasionally to make the site feel alive!
  useEffect(() => {
    const interval = setInterval(() => {
      setResumesCooked(prev => prev + (Math.random() > 0.7 ? 1 : 0));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Loading animation step tracker
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const selectSample = (sampleId: string) => {
    const sample = SAMPLE_RESUMES.find(s => s.id === sampleId);
    if (sample) {
      setResumeText(sample.text);
      // Scroll slightly to the textarea
      document.getElementById("editor-section")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
    const isText = file.type === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".json") || file.name.endsWith(".md");

    if (!isPdf && !isText) {
      setFileError("We currently only support text files (.txt, .md, .json) and PDF files (.pdf)!");
      return;
    }

    setFileError(null);

    if (isPdf) {
      try {
        setResumeText("⏳ Extrapolating and decrypting text from your PDF... Please hold.");
        
        const pdfjsLib = (window as any).pdfjsLib || (window as any)['pdfjs-dist/build/pdf'];
        if (!pdfjsLib) {
          throw new Error("PDF.js library is still loading. Please try again in 2 seconds.");
        }
        
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        let extractedText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(" ");
          extractedText += pageText + "\n";
        }

        if (!extractedText.trim()) {
          throw new Error("No text found in your PDF file. Is it a scanned image?");
        }

        setResumeText(extractedText);
      } catch (err: any) {
        console.error(err);
        setFileError(`Failed to parse PDF: ${err.message || err}`);
        setResumeText("");
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result;
        if (typeof text === "string") {
          setResumeText(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const triggerRoast = async () => {
    if (!resumeText.trim()) {
      setError("Please paste your resume text or select a spicy sample first!");
      return;
    }

    setLoading(true);
    setError(null);
    setRoastResult(null);

    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          roastStyle,
          persona: recruiterPersona
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        const msg = errorData.details 
          ? `${errorData.error} (Reason: ${errorData.details})`
          : (errorData.error || "Failed to generate roast. The oven might have overheated!");
        throw new Error(msg);
      }

      const data = await response.json();
      setRoastResult(data);
      setResumesCooked(prev => prev + 1);

      // Scroll to result section after rendering
      setTimeout(() => {
        document.getElementById("roast-results-section")?.scrollIntoView({ behavior: "smooth" });
      }, 100);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while roasting. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  const copyRoastToClipboard = () => {
    if (!roastResult) return;
    const shareText = `🔥 My Resume Roaster Score: ${roastResult.score}/100 - "${roastResult.title}"\n\n"${roastResult.brutalTruth}"\n\nGet roasted at ${window.location.origin}`;
    navigator.clipboard.writeText(shareText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleTailor = async () => {
    if (!jobDescription.trim()) {
      setTailorError("Please paste a target Job Description first!");
      return;
    }
    setTailorLoading(true);
    setTailorError(null);
    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        const msg = errData.details 
          ? `${errData.error} (Reason: ${errData.details})`
          : (errData.error || "Failed to tailor bullet points.");
        throw new Error(msg);
      }

      const data = await response.json();
      setTailorResult(data);
    } catch (err: any) {
      console.error(err);
      setTailorError(err.message || "An unexpected error occurred during optimization.");
    } finally {
      setTailorLoading(false);
    }
  };

  const handleCoverLetter = async () => {
    if (!jobDescription.trim()) {
      setCoverLetterError("Please paste a target Job Description first!");
      return;
    }
    setCoverLetterLoading(true);
    setCoverLetterError(null);
    try {
      const response = await fetch("/api/cover-letter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          tone: coverLetterTone
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        const msg = errData.details 
          ? `${errData.error} (Reason: ${errData.details})`
          : (errData.error || "Failed to generate cover letter.");
        throw new Error(msg);
      }

      const data = await response.json();
      setCoverLetterResult(data);
    } catch (err: any) {
      console.error(err);
      setCoverLetterError(err.message || "An unexpected error occurred during cover letter generation.");
    } finally {
      setCoverLetterLoading(false);
    }
  };

  const exportCoverLetterToPDF = () => {
    if (!coverLetterResult) return;
    const doc = new jsPDF();
    
    // Header Branding
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(224, 33, 138); // Magenta brand color
    doc.text("RESUME ROASTER - TAILORED COVER LETTER", 15, 25);
    
    // Thick horizontal offset line
    doc.setDrawColor(255, 180, 0); // Amber brand color
    doc.setLineWidth(1.5);
    doc.line(15, 30, 195, 30);
    
    // Subject Line
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.text(`Subject: ${coverLetterResult.subject}`, 15, 42);
    
    // Letter Body text wrapping
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    
    const splitBody = doc.splitTextToSize(coverLetterResult.body, 175);
    
    let currentY = 52;
    for (let i = 0; i < splitBody.length; i++) {
      if (currentY > 275) {
        doc.addPage();
        currentY = 20;
      }
      doc.text(splitBody[i], 15, currentY);
      currentY += 6;
    }
    
    // Recruiter Tip Section
    if (currentY > 250) {
      doc.addPage();
      currentY = 20;
    }
    
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.5);
    doc.line(15, currentY + 5, 195, currentY + 5);
    currentY += 15;
    
    doc.setFont("helvetica", "oblique");
    doc.setFontSize(9);
    doc.setTextColor(110, 110, 110);
    
    const splitTip = doc.splitTextToSize(`Strategy Tip: ${coverLetterResult.whyItWorksTip}`, 175);
    for (let i = 0; i < splitTip.length; i++) {
      if (currentY > 280) {
        doc.addPage();
        currentY = 20;
      }
      doc.text(splitTip[i], 15, currentY);
      currentY += 5;
    }
    
    doc.save("tailored_cover_letter.pdf");
  };

  const exportTailorToPDF = () => {
    if (!tailorResult) return;
    const doc = new jsPDF();
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(224, 33, 138); // Magenta brand color
    doc.text("RESUME ROASTER - OPTIMIZED BULLETS", 15, 25);
    
    // Decorative line
    doc.setDrawColor(255, 180, 0); // Amber brand color
    doc.setLineWidth(1.5);
    doc.line(15, 30, 195, 30);
    
    // Alignment Summary
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.text("ALIGNMENT STRATEGY", 15, 42);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(70, 70, 70);
    const splitSummary = doc.splitTextToSize(tailorResult.summaryOfAlignment, 175);
    let currentY = 48;
    for (let i = 0; i < splitSummary.length; i++) {
      doc.text(splitSummary[i], 15, currentY);
      currentY += 6;
    }
    
    currentY += 10;
    
    // Upgraded Bullet Points
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.text("UPGRADED BULLET POINTS", 15, currentY);
    currentY += 8;
    
    tailorResult.tailoredBullets.forEach((bullet, idx) => {
      if (currentY > 230) {
        doc.addPage();
        currentY = 25;
      }
      
      // Upgrade index
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(0, 184, 196); // Cyan brand color
      doc.text(`UPGRADE #${idx + 1}`, 15, currentY);
      currentY += 6;
      
      // Original Context
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(160, 50, 50);
      doc.text("Original:", 15, currentY);
      
      doc.setFont("helvetica", "normal");
      doc.setTextColor(110, 110, 110);
      const splitOrig = doc.splitTextToSize(bullet.originalContext, 155);
      let origY = currentY;
      for (let i = 0; i < splitOrig.length; i++) {
        doc.text(splitOrig[i], 35, origY);
        origY += 5;
      }
      currentY = Math.max(currentY + 6, origY + 3);
      
      // Tailored Context
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(40, 140, 40);
      doc.text("Tailored:", 15, currentY);
      
      doc.setFont("helvetica", "normal");
      doc.setTextColor(40, 40, 40);
      const splitTailor = doc.splitTextToSize(bullet.tailoredContext, 155);
      let tailorY = currentY;
      for (let i = 0; i < splitTailor.length; i++) {
        doc.text(splitTailor[i], 35, tailorY);
        tailorY += 5;
      }
      currentY = Math.max(currentY + 6, tailorY + 3);
      
      // Strategy/Reason
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text("Reason:", 15, currentY);
      
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      const splitReason = doc.splitTextToSize(bullet.reason, 155);
      let reasonY = currentY;
      for (let i = 0; i < splitReason.length; i++) {
        doc.text(splitReason[i], 35, reasonY);
        reasonY += 5;
      }
      currentY = Math.max(currentY + 10, reasonY + 8);
      
      // Horizontal separator line
      doc.setDrawColor(235, 235, 235);
      doc.setLineWidth(0.5);
      doc.line(15, currentY - 4, 195, currentY - 4);
    });
    
    doc.save("tailored_bullet_points.pdf");
  };

  const copyTailorToClipboard = () => {
    if (!tailorResult) return;
    const bulletsText = tailorResult.tailoredBullets
      .map(b => `• ${b.tailoredContext} (Reason: ${b.reason})`)
      .join("\n\n");
    const textToCopy = `Tailored Bullet Points:\n\n${bulletsText}\n\nSummary of Alignment:\n${tailorResult.summaryOfAlignment}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedTailor(true);
    setTimeout(() => setCopiedTailor(false), 2000);
  };

  const copyCoverLetterToClipboard = () => {
    if (!coverLetterResult) return;
    const textToCopy = `Subject: ${coverLetterResult.subject}\n\n${coverLetterResult.body}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedCoverLetter(true);
    setTimeout(() => setCopiedCoverLetter(false), 2000);
  };


  const startBuzzwordBurn = (buzzword: string) => {
    if (burningBuzzword) return;
    setBurningBuzzword(buzzword);
    setBurnProgress(0);
    
    const interval = setInterval(() => {
      setBurnProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setBurnedCount((c) => c + 1);
          setTimeout(() => setBurningBuzzword(null), 1000);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  return (
    <div className="min-h-screen bg-[#1E1A1D] text-[#F3F1F3] selection:bg-[#00F0FF] selection:text-black font-sans flex flex-col justify-between">
      
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row gap-4 justify-between items-center border-b border-white/5">
        <div className="group flex items-center gap-3.5 cursor-pointer transition-all duration-200 hover:scale-105 hover:-rotate-3 origin-center select-none">
          <Flame className="w-9 h-9 text-[#FF5A5F] animate-flame-breath cartoon-glow" />
          <span className="font-serif font-black text-3xl sm:text-4xl tracking-tight leading-none bg-gradient-to-r from-[#E0218A] to-[#FF5A5F] bg-clip-text text-transparent">
            Resume Roaster
          </span>
        </div>

        {/* Tab Navigation Switches */}
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setActiveTab("oven")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "oven"
                ? "bg-white/10 text-white font-bold"
                : "text-white/55 hover:text-white/80"
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            The Oven
          </button>
          <button
            onClick={() => setActiveTab("firepit")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "firepit"
                ? "bg-gradient-to-r from-[#FF5E62] to-[#FF9966] text-black font-extrabold"
                : "text-white/55 hover:text-[#FF9966]"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            The Fire Pit
          </button>
        </div>

        <div className="hidden md:flex items-center gap-4 text-xs tracking-wider text-white/50 uppercase font-mono">
          <span className="flex items-center gap-1.5 text-[#00F0FF]/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            Oven Temperature: High
          </span>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-10 md:py-16">
        
        {activeTab === "oven" ? (
          /* ================= PAGE 1: THE OVEN ================= */
          <div className="flex flex-col lg:grid lg:grid-cols-12 gap-12 items-start">
            
            {/* Left Column: Headline and Info */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono tracking-wider bg-white/5 border border-white/10 text-white/70">
                  <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" /> Professional AI Roast Engine
                </span>
                <h1 className="font-serif font-light text-5xl md:text-7xl leading-[1.05] text-white tracking-tight italic">
                  Let's cook your <br />
                  <span className="text-[#00F0FF] font-normal not-italic pr-2 font-serif">career choices.</span>
                </h1>
              </div>
              
              <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-md">
                Upload your resume, select your heat tolerance, and watch our hyper-caffeinated server-side recruiter dismantle your buzzwords, expose your templates, and suggest some surprisingly useful career fixes.
              </p>

              {/* Statistics Box */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <div className="border-l-2 border-[#00F0FF]/30 pl-4 py-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Resumes Toasted</div>
                  <div className="text-2xl font-semibold text-white mt-1 font-mono">{resumesCooked.toLocaleString()}</div>
                </div>
                <div className="border-l-2 border-white/10 pl-4 py-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Critique Rating</div>
                  <div className="text-2xl font-semibold text-[#00F0FF] mt-1 font-mono">10/10 Savage</div>
                </div>
              </div>

              {/* Pre-made Spicy Samples */}
              <div id="quick-samples" className="space-y-3 pt-6">
                <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 flex items-center gap-2">
                  <Briefcase className="w-3 h-3" /> Don't have a resume handy? Try a victim:
                </h3>
                <div className="flex flex-col gap-2.5">
                  {SAMPLE_RESUMES.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => selectSample(sample.id)}
                      className="w-full text-left p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-[#00F0FF]/40 hover:bg-white/[0.06] transition-all group flex justify-between items-center"
                    >
                      <div className="space-y-0.5">
                        <div className="font-medium text-xs text-white group-hover:text-[#00F0FF] transition-colors flex items-center gap-1.5">
                          {sample.name} 
                          <span className="text-[10px] font-mono text-white/40 font-normal">({sample.role})</span>
                        </div>
                        <div className="text-[11px] text-white/50 line-clamp-1">{sample.description}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-[#00F0FF] group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Box */}
            <div className="lg:col-span-7 w-full flex flex-col space-y-8">
              
              {/* Glass Upload Card */}
              <div className="w-full rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 p-6 md:p-8 shadow-[6px_6px_0px_0px_#000000] relative">
                <div className="absolute top-3 right-4 flex items-center gap-1.5 text-[10px] font-mono text-[#00F0FF]/60 uppercase bg-[#00F0FF]/5 px-2.5 py-1 rounded-md border border-[#00F0FF]/15">
                  <span className="w-1.5 h-1.5 bg-[#00F0FF] rounded-full animate-pulse"></span>
                  Secure Server Sandbox
                </div>

                <div className="space-y-6">
                  
                  {/* Text Area & Drag-Drop */}
                  <div id="editor-section" className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-mono uppercase tracking-widest text-white/70 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#00F0FF]" /> Paste Resume Text
                      </label>
                      
                      {/* File Upload Trigger */}
                      <div>
                        <input 
                          type="file" 
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept=".txt,.json,.md,.pdf"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-[11px] font-mono text-[#00F0FF] hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-none"
                        >
                          <UploadCloud className="w-3 h-3" /> Or upload .txt / .pdf file
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <textarea
                        value={resumeText}
                        onChange={(e) => {
                          setResumeText(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="ALEXANDER DUPONT&#10;Lead Synergy Orchestrator&#10;&#10;EXPERIENCE:&#10;- Facilitated bi-weekly alignment paradigm shifts across cross-functional tribes...&#10;- Optimized PowerPoint deck color palettes..."
                        rows={10}
                        className="w-full p-4 rounded-xl bg-black/40 border border-white/10 focus:border-[#00F0FF]/60 focus:ring-1 focus:ring-[#00F0FF]/30 outline-none text-sm text-white/90 placeholder-white/20 resize-y font-mono"
                      />
                      {resumeText && (
                        <button
                          type="button"
                          onClick={() => setResumeText("")}
                          className="absolute right-3 bottom-4 text-[10px] font-mono bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-white/70 transition-all cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    {fileError && (
                      <p className="text-xs text-amber-400 font-mono mt-1 flex items-center gap-1">
                        <Info className="w-3 h-3 flex-shrink-0" /> {fileError}
                      </p>
                    )}
                  </div>

                  {/* Select Recruiter Persona */}
                  <div className="space-y-3">
                    <span className="text-xs font-mono uppercase tracking-widest text-white/70 block">
                      Choose Your Roast Persona:
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRecruiterPersona("exhausted-recruiter")}
                        className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 min-h-[90px] ${
                          recruiterPersona === "exhausted-recruiter"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Skull className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-xs font-semibold uppercase tracking-wider font-mono">Cynical Recruiter</span>
                        </div>
                        <span className="text-[10px] leading-tight opacity-75">Caffeine-crashed tech filterer with zero tolerance for templates.</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRecruiterPersona("crypto-vc")}
                        className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 min-h-[90px] ${
                          recruiterPersona === "crypto-vc"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-xs font-semibold uppercase tracking-wider font-mono">Web3 VC Bro</span>
                        </div>
                        <span className="text-[10px] leading-tight opacity-75">Hyperactive gigabrain searching for absolute career alpha.</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRecruiterPersona("corporate-boomer")}
                        className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 min-h-[90px] ${
                          recruiterPersona === "corporate-boomer"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-xs font-semibold uppercase tracking-wider font-mono">Boomer Boss</span>
                        </div>
                        <span className="text-[10px] leading-tight opacity-75">Values firm handshakes and thinks remote work is a plague.</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRecruiterPersona("passive-hr")}
                        className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 min-h-[90px] ${
                          recruiterPersona === "passive-hr"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-xs font-semibold uppercase tracking-wider font-mono">Passive HR</span>
                        </div>
                        <span className="text-[10px] leading-tight opacity-75">Toxic positivity & polite smiles hiding brutal cultural rejection.</span>
                      </button>
                    </div>
                  </div>

                  {/* Roast Heat Level Selector */}
                  <div className="space-y-3">
                    <span className="text-xs font-mono uppercase tracking-widest text-white/70 block">
                      Select Oven Heat Level:
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setRoastStyle("constructive")}
                        className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          roastStyle === "constructive"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider font-mono">Warm & Cozy</span>
                        <span className="text-[9px] opacity-60">Constructive advice first</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRoastStyle("balanced")}
                        className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          roastStyle === "balanced"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider font-mono">Medium Heat</span>
                        <span className="text-[9px] opacity-60">Balanced sarcasm & truth</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRoastStyle("extra-crispy")}
                        className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          roastStyle === "extra-crispy"
                            ? "bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-white/50 hover:bg-white/[0.04] hover:text-white/80"
                        }`}
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider font-mono">Extra Crispy</span>
                        <span className="text-[9px] opacity-60 text-red-400">Brutal, savage destruction</span>
                      </button>
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex gap-3 items-start font-mono">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-bold">Oven Safety Error:</span>
                        <p className="opacity-90 leading-relaxed">{error}</p>
                      </div>
                    </div>
                  )}

                  {/* Pushable Action Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={triggerRoast}
                      className={`w-full group font-mono font-bold uppercase tracking-wider text-black text-sm py-4 px-6 rounded-xl transition-all cursor-pointer relative overflow-hidden ${
                        loading 
                          ? "bg-neutral-800 text-neutral-400 border-b-4 border-neutral-900 cursor-not-allowed" 
                          : "bg-[#00F0FF] hover:bg-[#00d8e6] active:translate-y-[2px] active:border-b-[2px] border-b-4 border-[#00B8C4]"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2">
                        {loading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-neutral-400" />
                            <span>PREPARING THE OVEN...</span>
                          </>
                        ) : (
                          <>
                            <Flame className="w-4 h-4 animate-bounce" />
                            <span>ROAST MY RESUME</span>
                          </>
                        )}
                      </div>
                    </button>
                  </div>

                </div>
              </div>

              {/* Loading Display */}
              {loading && (
                <div className="w-full rounded-2xl bg-white/[0.02] border border-white/5 p-8 text-center space-y-4 animate-pulse">
                  <div className="relative inline-flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#00F0FF] animate-spin"></div>
                    <Flame className="w-7 h-7 text-red-400 absolute animate-pulse" />
                  </div>
                  <div className="space-y-1.5 max-w-sm mx-auto">
                    <div className="text-[#00F0FF] font-mono text-xs uppercase tracking-wider">ROASTING IN PROGRESS</div>
                    <p className="text-white/80 font-serif italic text-lg leading-snug">
                      "{loadingMessages[loadingStep]}"
                    </p>
                    <div className="w-32 h-1 bg-white/10 rounded-full mx-auto overflow-hidden mt-3">
                      <div className="h-full bg-gradient-to-r from-[#00F0FF] to-red-400 animate-[shimmer_1.5s_infinite]" style={{ width: "60%" }}></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Roast Results Display */}
              {roastResult && !loading && (
                <div id="roast-results-section" className="w-full rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden shadow-2xl space-y-0 transition-all">
                  
                  {/* Burn Meter / Header */}
                  <div className="p-6 md:p-8 bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/20 px-2 py-0.5 rounded-full">
                          Diagnosis COMPLETE
                        </span>
                        <span className="text-xs text-white/40 font-mono">
                          Level: {roastStyle === "extra-crispy" ? "Savage" : roastStyle === "balanced" ? "Extra Hot" : "Mild Toast"}
                        </span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-serif font-semibold text-white tracking-tight italic mt-1">
                        "{roastResult.title}"
                      </h2>
                    </div>

                    {/* Toast Score Meter */}
                    <div className="flex items-center gap-4 bg-white/[0.03] border border-white/10 p-3 rounded-xl">
                      <div className="text-right">
                        <div className="text-[9px] font-mono uppercase text-white/40 tracking-wider">Toastiness Level</div>
                        <div className="text-xs font-mono font-bold text-white/90">
                          {roastResult.score >= 80 ? "🔥 CHARCOAL" : roastResult.score >= 50 ? "⚡ CRISPY" : "🍞 WARM"}
                        </div>
                      </div>
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center border border-red-500/20 bg-red-500/10 relative">
                        <span className="absolute text-[10px] font-mono top-1 text-white/40">SCORE</span>
                        <span className="text-lg font-mono font-extrabold text-[#00F0FF] mt-3">
                          {roastResult.score}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Results Sub-Tab Navigation */}
                  <div className="flex border-b border-white/10 bg-black/40 p-1">
                    <button
                      type="button"
                      onClick={() => setResultSubTab("diagnosis")}
                      className={`flex-1 py-3 px-2 text-[10px] md:text-xs font-mono font-semibold uppercase tracking-wider text-center transition-all cursor-pointer border-r border-white/5 last:border-0 ${
                        resultSubTab === "diagnosis"
                          ? "bg-white/[0.05] text-[#00F0FF]"
                          : "text-white/40 hover:text-white/80 hover:bg-white/[0.01]"
                      }`}
                    >
                      🔥 The Roast
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultSubTab("tailor")}
                      className={`flex-1 py-3 px-2 text-[10px] md:text-xs font-mono font-semibold uppercase tracking-wider text-center transition-all cursor-pointer border-r border-white/5 last:border-0 ${
                        resultSubTab === "tailor"
                          ? "bg-white/[0.05] text-[#00F0FF]"
                          : "text-white/40 hover:text-white/80 hover:bg-white/[0.01]"
                      }`}
                    >
                      ✂️ The Tailor
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultSubTab("cover-letter")}
                      className={`flex-1 py-3 px-2 text-[10px] md:text-xs font-mono font-semibold uppercase tracking-wider text-center transition-all cursor-pointer ${
                        resultSubTab === "cover-letter"
                          ? "bg-white/[0.05] text-[#00F0FF]"
                          : "text-white/40 hover:text-white/80 hover:bg-white/[0.01]"
                      }`}
                    >
                      ✉️ Cover Letter
                    </button>
                  </div>

                  {/* Card Content Area based on Sub-Tabs */}
                  <div className="p-6 md:p-8">
                    
                    {/* SUB-TAB 1: DIAGNOSIS */}
                    {resultSubTab === "diagnosis" && (
                      <div className="space-y-8">
                        {/* Brutal Truth */}
                        <div className="p-5 rounded-xl bg-amber-500/[0.05] border border-amber-500/15 space-y-2">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400/90 flex items-center gap-1.5">
                            <Skull className="w-3.5 h-3.5 text-amber-400" /> The Brutal Truth Behind Your Jargon:
                          </span>
                          <p className="text-amber-200/90 text-sm italic font-serif leading-relaxed">
                            "{roastResult.brutalTruth}"
                          </p>
                        </div>

                        {/* Overall Paragraph */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-mono uppercase tracking-widest text-white/40">Comprehensive Assessment:</h4>
                          <p className="text-white/80 text-sm leading-relaxed font-mono">
                            {roastResult.overallRoast}
                          </p>
                        </div>

                        {/* Specific Flaws (The Burn Log) */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-mono uppercase tracking-widest text-red-400/80 flex items-center gap-1.5">
                            <Flame className="w-3.5 h-3.5 text-red-500" /> Critical Failures Found:
                          </h4>
                          <div className="grid gap-2.5">
                            {roastResult.flaws.map((flaw, idx) => (
                              <div key={idx} className="flex gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/5 items-start">
                                <span className="text-red-400 font-mono text-xs flex-shrink-0 bg-red-400/10 px-1.5 py-0.5 rounded border border-red-400/20">
                                  #{idx + 1}
                                </span>
                                <p className="text-white/85 text-xs font-mono leading-relaxed">{flaw}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Alternative Job Titles */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-mono uppercase tracking-widest text-[#00F0FF]/80 flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-[#00F0FF]" /> Recommended Honest Titles:
                          </h4>
                          <div className="flex flex-wrap gap-2.5">
                            {roastResult.alternativeTitles.map((title, idx) => (
                              <span 
                                key={idx} 
                                className="px-3 py-1.5 rounded-lg bg-[#00F0FF]/5 border border-[#00F0FF]/10 text-[#00F0FF] text-xs font-mono"
                              >
                                {title}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Olive Branch: Constructive Advice */}
                        <div className="pt-6 border-t border-white/5 space-y-4">
                          <div className="flex items-center gap-2">
                            <Lightbulb className="w-4 h-4 text-emerald-400" />
                            <h4 className="text-xs font-mono uppercase tracking-widest text-emerald-400/90">
                              The Olive Branch (How to Actually Fix This)
                            </h4>
                          </div>
                          <div className="grid gap-2.5">
                            {roastResult.constructiveAdvice.map((advice, idx) => (
                              <div key={idx} className="flex gap-3 items-start text-xs text-white/70">
                                <CornerDownRight className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                <p className="leading-relaxed">{advice}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Action Buttons: Copy & Share */}
                        <div className="pt-4 flex flex-col sm:flex-row gap-3">
                          <button
                            type="button"
                            onClick={copyRoastToClipboard}
                            className="flex-1 py-3.5 px-5 rounded-xl border border-white/10 hover:border-white/30 hover:bg-white/[0.04] text-white font-mono text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-4 h-4 text-emerald-400" />
                                <span className="text-emerald-400">COPIED LINK & CARD INFO!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>SHARE THIS ROAST RESULT</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              document.getElementById("editor-section")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="py-3.5 px-6 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <span>ROAST ANOTHER</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SUB-TAB 2: THE TAILOR */}
                    {resultSubTab === "tailor" && (
                      <div className="space-y-8">
                        <div className="p-5 rounded-xl bg-cyan-500/[0.05] border border-cyan-500/15 space-y-2">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF] flex items-center gap-1.5 font-bold">
                            <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" /> The Tailor - Bypass Filters:
                          </span>
                          <p className="text-cyan-200/95 text-xs font-mono leading-relaxed">
                            Paste the target Job Description below. We'll identify key skills and rewrite your actual resume bullet points to map perfectly to the role while preserving your custom, playful layout.
                          </p>
                        </div>

                        {/* Job Description Input */}
                        <div className="space-y-2.5">
                          <label className="text-xs font-mono text-white/50 uppercase tracking-wider block">
                            Target Job Description:
                          </label>
                          <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder="Paste duties, core requirements, or complete job listing text here..."
                            rows={6}
                            className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-white/20 text-xs font-mono focus:outline-none focus:border-[#00F0FF]/60 transition-all focus:ring-1 focus:ring-[#00F0FF]/30"
                          />
                        </div>

                        {tailorError && (
                          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex gap-2.5 items-start font-mono">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                            <p>{tailorError}</p>
                          </div>
                        )}

                        {/* Tailor CTA Button */}
                        <div className="pt-1">
                          <button
                            type="button"
                            disabled={tailorLoading}
                            onClick={handleTailor}
                            className={`w-full group font-mono font-bold uppercase tracking-wider text-black text-xs py-4 px-6 rounded-xl transition-all cursor-pointer relative overflow-hidden ${
                              tailorLoading 
                                ? "bg-neutral-800 text-neutral-400 border-b-4 border-neutral-900 cursor-not-allowed" 
                                : "bg-[#00F0FF] hover:bg-[#00d8e6] active:translate-y-[2px] active:border-b-[2px] border-b-4 border-[#00B8C4]"
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2">
                              {tailorLoading ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span>REWEAVING BULLETS...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4" />
                                  <span>TAILOR MY BULLET POINTS</span>
                                </>
                              )}
                            </div>
                          </button>
                        </div>

                        {/* Tailored Output Display */}
                        {tailorResult && (
                          <div className="space-y-6 pt-6 border-t border-white/10">
                            <div className="p-4 rounded-xl bg-emerald-500/[0.05] border border-emerald-500/15 space-y-1.5">
                              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block font-bold">
                                Alignment Summary:
                              </span>
                              <p className="text-white/80 text-xs font-mono leading-relaxed">
                                {tailorResult.summaryOfAlignment}
                              </p>
                            </div>

                            <div className="space-y-4">
                              <h4 className="text-xs font-mono uppercase tracking-widest text-[#00F0FF]/80">
                                Side-by-Side Upgrades:
                              </h4>
                              
                              <div className="grid gap-4">
                                {tailorResult.tailoredBullets.map((bullet, idx) => (
                                  <div key={idx} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
                                    <div className="flex justify-between items-center">
                                      <span className="text-[10px] font-mono text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/20 px-2 py-0.5 rounded">
                                        UPGRADE #{idx + 1}
                                      </span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="p-3 rounded-lg bg-red-500/[0.02] border border-red-500/10 space-y-1">
                                        <span className="text-[9px] font-mono text-red-400 uppercase tracking-widest block">Original Concept:</span>
                                        <p className="text-white/50 text-xs font-mono leading-relaxed italic">
                                          "{bullet.originalContext}"
                                        </p>
                                      </div>
                                      
                                      <div className="p-3 rounded-lg bg-emerald-500/[0.03] border border-emerald-500/20 space-y-1">
                                        <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest block">Tailored & Quantified:</span>
                                        <p className="text-[#00F0FF] text-xs font-mono leading-relaxed font-semibold">
                                          "{bullet.tailoredContext}"
                                        </p>
                                      </div>
                                    </div>

                                    <div className="pt-2 border-t border-white/[0.03] flex items-start gap-1.5 text-[10px] font-mono">
                                      <span className="text-amber-400">Strategy:</span>
                                      <p className="text-white/60">{bullet.reason}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* 3D Buttons: Copy and PDF Export */}
                            <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <button
                                type="button"
                                onClick={copyTailorToClipboard}
                                className="w-full font-mono font-bold uppercase tracking-wider text-black text-xs py-4 px-6 rounded-2xl transition-all cursor-pointer relative overflow-hidden bg-[#00F0FF] hover:bg-[#00d8e6] active:translate-y-[2px] active:border-b-[2px] border-b-4 border-[#00B8C4]"
                              >
                                <div className="flex items-center justify-center gap-2">
                                  {copiedTailor ? (
                                    <>
                                      <Check className="w-4 h-4" />
                                      <span>COPIED TO CLIPBOARD!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-4 h-4" />
                                      <span>COPY TAILORED BULLETS</span>
                                    </>
                                  )}
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={exportTailorToPDF}
                                className="w-full font-mono font-bold uppercase tracking-wider text-white text-xs py-4 px-6 rounded-2xl transition-all cursor-pointer relative overflow-hidden bg-[#E0218A] hover:bg-[#c41675] active:translate-y-[4px] active:border-b-[2px] border-b-[6px] border-black"
                              >
                                <div className="flex items-center justify-center gap-2">
                                  <FileDown className="w-4 h-4" />
                                  <span>EXPORT TO PDF</span>
                                </div>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* SUB-TAB 3: THE COVER LETTER */}
                    {resultSubTab === "cover-letter" && (
                      <div className="space-y-8">
                        <div className="p-5 rounded-2xl bg-cyan-500/[0.05] border border-cyan-500/15 space-y-2">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF] flex items-center gap-1.5 font-bold">
                            <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" /> The Cover Letter - Stand Out:
                          </span>
                          <p className="text-cyan-200/95 text-xs font-mono leading-relaxed">
                            Paste the target Job Description below. We'll generate a highly customized, warm, witty, first-person cover letter that matches your actual experience to their exact needs.
                          </p>
                        </div>

                        {/* Interactive Tone Slider */}
                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4 shadow-md">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-mono uppercase tracking-wider text-white/60 font-semibold flex items-center gap-2">
                              <Sliders className="w-4 h-4 text-[#FFB400]" /> Cover Letter Tone:
                            </span>
                            <span className="text-xs font-mono font-bold text-[#FF5A5F] px-2.5 py-1 bg-black/50 border border-[#FF5A5F]/20 rounded-lg">
                              {coverLetterTone < 25 
                                ? "👔 Professional & Polite" 
                                : coverLetterTone < 50 
                                  ? "🤝 Warm & Personable" 
                                  : coverLetterTone < 75 
                                    ? "⚡ Witty & Engaging" 
                                    : "🌶️ Brutally Witty & Edgy"
                              } ({coverLetterTone}%)
                            </span>
                          </div>
                          
                          <div className="space-y-2">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={coverLetterTone}
                              onChange={(e) => setCoverLetterTone(Number(e.target.value))}
                              className="w-full h-2 bg-[#FFB400] rounded-lg appearance-none cursor-pointer focus:outline-none 
                                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#FF5A5F] [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:active:cursor-grabbing 
                                         [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#FF5A5F] [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:cursor-grab"
                            />
                            
                            <div className="flex justify-between text-[10px] font-mono text-white/40">
                              <span className={coverLetterTone < 25 ? "text-[#FF5A5F] font-bold" : ""}>Polite & Formal (0%)</span>
                              <span className={(coverLetterTone >= 25 && coverLetterTone < 75) ? "text-[#FF5A5F] font-bold" : ""}>Balanced (50%)</span>
                              <span className={coverLetterTone >= 75 ? "text-[#FF5A5F] font-bold" : ""}>Witty & Edgy (100%)</span>
                            </div>
                          </div>
                        </div>

                        {/* Job Description Input (synced!) */}
                        <div className="space-y-2.5">
                          <label className="text-xs font-mono text-white/50 uppercase tracking-wider block">
                            Target Job Description:
                          </label>
                          <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder="Paste duties, core requirements, or complete job listing text here..."
                            rows={6}
                            className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-white/20 text-xs font-mono focus:outline-none focus:border-[#00F0FF]/60 transition-all focus:ring-1 focus:ring-[#00F0FF]/30"
                          />
                        </div>

                        {coverLetterError && (
                          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex gap-2.5 items-start font-mono">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                            <p>{coverLetterError}</p>
                          </div>
                        )}

                        {/* Cover Letter CTA Button */}
                        <div className="pt-1">
                          <button
                            type="button"
                            disabled={coverLetterLoading}
                            onClick={handleCoverLetter}
                            className={`w-full group font-mono font-bold uppercase tracking-wider text-black text-xs py-4 px-6 rounded-xl transition-all cursor-pointer relative overflow-hidden ${
                              coverLetterLoading 
                                ? "bg-neutral-800 text-neutral-400 border-b-4 border-neutral-900 cursor-not-allowed" 
                                : "bg-[#00F0FF] hover:bg-[#00d8e6] active:translate-y-[2px] active:border-b-[2px] border-b-4 border-[#00B8C4]"
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2">
                              {coverLetterLoading ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span>CRAFTING LETTER...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4" />
                                  <span>GENERATE COVER LETTER</span>
                                </>
                              )}
                            </div>
                          </button>
                        </div>

                        {/* Cover Letter Output Display */}
                        {coverLetterResult && (
                          <div className="space-y-6 pt-6 border-t border-white/10">
                            <div className="p-6 md:p-8 rounded-xl bg-black/40 border border-white/10 space-y-6">
                              <div className="pb-4 border-b border-white/10">
                                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">Subject Line:</span>
                                <h4 className="text-[#00F0FF] text-sm font-mono font-bold">
                                  {coverLetterResult.subject}
                                </h4>
                              </div>
                              
                              <div className="whitespace-pre-wrap text-white/90 text-xs font-mono leading-relaxed max-h-[400px] overflow-y-auto pr-2">
                                {coverLetterResult.body}
                              </div>
                            </div>

                            {/* Psychological Advice Tip bubble */}
                            <div className="p-4 rounded-xl bg-amber-500/[0.05] border border-amber-500/15 flex items-start gap-3">
                              <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block font-bold">Why This Cover Letter Works:</span>
                                <p className="text-white/60 text-[11px] font-mono leading-normal">
                                  {coverLetterResult.whyItWorksTip}
                                </p>
                              </div>
                            </div>

                            {/* 3D Buttons: Copy and PDF Export */}
                            <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <button
                                type="button"
                                onClick={copyCoverLetterToClipboard}
                                className="w-full font-mono font-bold uppercase tracking-wider text-black text-xs py-4 px-6 rounded-2xl transition-all cursor-pointer relative overflow-hidden bg-[#00F0FF] hover:bg-[#00d8e6] active:translate-y-[2px] active:border-b-[2px] border-b-4 border-[#00B8C4]"
                              >
                                <div className="flex items-center justify-center gap-2">
                                  {copiedCoverLetter ? (
                                    <>
                                      <Check className="w-4 h-4" />
                                      <span>COPIED LETTER!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-4 h-4" />
                                      <span>COPY COVER LETTER</span>
                                    </>
                                  )}
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={exportCoverLetterToPDF}
                                className="w-full font-mono font-bold uppercase tracking-wider text-white text-xs py-4 px-6 rounded-2xl transition-all cursor-pointer relative overflow-hidden bg-[#E0218A] hover:bg-[#c41675] active:translate-y-[4px] active:border-b-[2px] border-b-[6px] border-black"
                              >
                                <div className="flex items-center justify-center gap-2">
                                  <FileDown className="w-4 h-4" />
                                  <span>EXPORT TO PDF</span>
                                </div>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                </div>
              )}


            </div>

          </div>
        ) : (
          /* ================= PAGE 2: THE FIRE PIT DASHBOARD ================= */
          <div className="space-y-12">
            
            {/* Header section with sunset colors */}
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono tracking-wider bg-orange-500/10 border border-orange-500/20 text-orange-400">
                <Flame className="w-3.5 h-3.5" /> Live From The Hearth
              </span>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif font-light text-5xl md:text-6xl leading-tight text-white tracking-tight italic">
                    The <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF5E62] to-[#FF9966] font-normal not-italic font-serif">Fire Pit Dashboard</span>
                  </h1>
                  <p className="text-white/60 text-sm md:text-base max-w-xl mt-2">
                    Real-time stats from roasted applicants, common buzzword frequencies incinerated, and a live stream of hilarious carbonized outcomes.
                  </p>
                </div>
                
                {/* Global Status Bar */}
                <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block">Average Crispiness</span>
                    <span className="text-lg font-mono font-bold text-orange-400">76.4% Burned</span>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                    <Gauge className="w-6 h-6 text-orange-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Sunset Thermals & Highlight Stats (Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-6 space-y-4 relative overflow-hidden group hover:border-[#FF5E62]/30 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#FF5E62]/10 to-transparent rounded-bl-full pointer-events-none"></div>
                <div className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Total Energy Released</div>
                <div className="space-y-1">
                  <div className="text-3xl font-mono font-bold text-[#FF5E62]">1.24 GW</div>
                  <div className="text-xs text-white/60 flex items-center gap-1 font-mono">
                    <TrendingUp className="w-3 h-3 text-emerald-400" /> +14.2% this week
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-6 space-y-4 relative overflow-hidden group hover:border-orange-500/30 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-orange-500/10 to-transparent rounded-bl-full pointer-events-none"></div>
                <div className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Synergies Dismantled</div>
                <div className="space-y-1">
                  <div className="text-3xl font-mono font-bold text-orange-400">{burnedCount.toLocaleString()}</div>
                  <div className="text-xs text-white/60 flex items-center gap-1 font-mono">
                    <Flame className="w-3 h-3 text-orange-400" /> Active incineration
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-6 space-y-4 relative overflow-hidden group hover:border-amber-500/30 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full pointer-events-none"></div>
                <div className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Agile Decks Intercepted</div>
                <div className="space-y-1">
                  <div className="text-3xl font-mono font-bold text-amber-400">8,912</div>
                  <div className="text-xs text-white/60 flex items-center gap-1 font-mono">
                    <History className="w-3 h-3 text-amber-400" /> 100% template match
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-6 space-y-4 relative overflow-hidden group hover:border-emerald-500/30 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none"></div>
                <div className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Useful Career Ideas Deployed</div>
                <div className="space-y-1">
                  <div className="text-3xl font-mono font-bold text-emerald-400">4,206</div>
                  <div className="text-xs text-white/60 flex items-center gap-1 font-mono">
                    <Check className="w-3 h-3 text-emerald-400" /> Real actionable items
                  </div>
                </div>
              </div>

            </div>

            {/* Dashboard Sections: Leaderboard & Interactive Buzzword Burner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Leaderboard: Wall of Ash */}
              <div className="lg:col-span-7 bg-white/[0.03] rounded-2xl border border-white/10 p-6 md:p-8 space-y-6 shadow-[6px_6px_0px_0px_#000000]">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#FF9966]" />
                    <h3 className="font-serif italic text-xl font-medium text-white">The Leaderboard of Ash</h3>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-white/40">Updated Live</span>
                </div>

                <p className="text-xs text-white/50 font-mono">
                  The most frequently cited empty descriptors incinerated by the Resume Roaster AI during assessments:
                </p>

                <div className="space-y-4">
                  
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-white/80">"Leveraged Synergies Across Tribe Squads"</span>
                      <span className="text-orange-400">98.9% Ash Density</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5E62] to-[#FF9966] rounded-full" style={{ width: "98.9%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-white/80">"Highly Motivated Dynamic Self-Starter"</span>
                      <span className="text-orange-400">89.4% Ash Density</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5E62] to-[#FF9966] rounded-full" style={{ width: "89.4%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-white/80">"Disruptive Web3 Thought Leader & Visionary"</span>
                      <span className="text-orange-400">84.1% Ash Density</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5E62] to-[#FF9966] rounded-full" style={{ width: "84.1%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-white/80">"Responsible for driving end-to-end alignment"</span>
                      <span className="text-orange-400">76.3% Ash Density</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5E62] to-[#FF9966] rounded-full" style={{ width: "76.3%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-white/80">"Passionate, detail-oriented coding ninja"</span>
                      <span className="text-orange-400">62.8% Ash Density</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5E62] to-[#FF9966] rounded-full" style={{ width: "62.8%" }}></div>
                    </div>
                  </div>

                </div>

                <div className="p-4 rounded-xl bg-orange-500/[0.05] border border-orange-500/15 text-xs text-orange-200 flex gap-3 items-start">
                  <Info className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-mono">
                    💡 <span className="font-bold">Pro-tip:</span> If you have more than 3 of these phrases on your resume, the server AI recruiter automatically flags you as a ChatGPT-generated candidate. Better warm up those keys.
                  </p>
                </div>
              </div>

              {/* Interactive Buzzword Burner Card */}
              <div className="lg:col-span-5 bg-white/[0.03] rounded-2xl border border-white/10 p-6 md:p-8 space-y-6 shadow-[6px_6px_0px_0px_#000000]">
                <div className="border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-orange-400" />
                    <h3 className="font-serif italic text-xl font-medium text-white">Manual Buzzword Incinerator</h3>
                  </div>
                </div>

                <p className="text-xs text-white/60 leading-relaxed font-mono">
                  Got a buzzword that drives you absolutely crazy? Click to incinerate it and heat up the fire pit database. Watch it turn to digital charcoal in real time:
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {BUZZWORDS.map((buzzword) => (
                    <button
                      key={buzzword}
                      onClick={() => startBuzzwordBurn(buzzword)}
                      disabled={burningBuzzword !== null}
                      className={`p-2.5 rounded-lg border text-[11px] font-mono text-left transition-all ${
                        burningBuzzword === buzzword
                          ? "bg-orange-500/10 border-orange-500 text-orange-400 animate-pulse cursor-not-allowed"
                          : "bg-white/[0.02] border-white/5 text-white/70 hover:bg-white/[0.06] hover:border-[#FF5E62]/40 cursor-pointer"
                      }`}
                    >
                      {buzzword}
                    </button>
                  ))}
                </div>

                {/* Progress Visualizer */}
                {burningBuzzword && (
                  <div className="p-4 rounded-xl bg-black/30 border border-orange-500/20 space-y-3">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-white/60">Incinerating:</span>
                      <span className="text-orange-400 font-bold">{burningBuzzword}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5E62] via-orange-500 to-[#FF9966] transition-all" style={{ width: `${burnProgress}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-white/40">
                      <span>{burnProgress < 100 ? "Sparking..." : "CRISP COMPLETE!"}</span>
                      <span>{burnProgress}%</span>
                    </div>
                  </div>
                )}

                {/* Counter visual */}
                <div className="bg-black/20 p-4 rounded-xl flex items-center justify-between border border-white/5 font-mono text-xs">
                  <span className="text-white/40 uppercase tracking-wider">Total Manual Burns Today</span>
                  <span className="font-bold text-orange-400 text-sm">{(burnedCount - 48290).toLocaleString()} times</span>
                </div>
              </div>

            </div>

            {/* Ash & Embers Recent Feed */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-orange-400" />
                <h3 className="font-serif italic text-2xl font-medium text-white">Recent Anonymous Ash Feeds</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="rounded-xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 p-5 space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] hover:border-orange-500/20 transition-all">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-[#FF5E62] uppercase tracking-wider bg-[#FF5E62]/10 border border-[#FF5E62]/20 px-2.5 py-0.5 rounded-full">
                      92/100 CRISP
                    </span>
                    <span className="text-[10px] font-mono text-white/30">2m ago</span>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-medium text-sm text-white font-mono">"VP of Meaningless Deliverables"</h4>
                    <p className="text-xs text-white/40 font-mono">8 years experience &bull; Project Manager</p>
                  </div>
                  <p className="text-xs text-white/70 italic leading-relaxed font-serif">
                    "Your synergy index is dangerously high. You make detailed PowerPoint decks outlining exactly why previous slideshows failed to facilitate stakeholder alignment."
                  </p>
                </div>

                <div className="rounded-xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 p-5 space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] hover:border-orange-500/20 transition-all">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-[#FF5E62] uppercase tracking-wider bg-[#FF5E62]/10 border border-[#FF5E62]/20 px-2.5 py-0.5 rounded-full">
                      84/100 CRISP
                    </span>
                    <span className="text-[10px] font-mono text-white/30">12m ago</span>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-medium text-sm text-white font-mono">"The Blockchain Buzzword Bubble"</h4>
                    <p className="text-xs text-white/40 font-mono">3 years experience &bull; Smart Contract Dev</p>
                  </div>
                  <p className="text-xs text-white/70 italic leading-relaxed font-serif">
                    "Deployed numerous decentralized sentiment capture paradigms. That is a sophisticated way of saying you launched a meme token that lost $12,000 of your friends' capital."
                  </p>
                </div>

                <div className="rounded-xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 p-5 space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] hover:border-orange-500/20 transition-all">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-amber-500 uppercase tracking-wider bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                      51/100 TOASTY
                    </span>
                    <span className="text-[10px] font-mono text-white/30">45m ago</span>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-medium text-sm text-white font-mono">"The Over-Optimistic Intern"</h4>
                    <p className="text-xs text-white/40 font-mono">CS Freshman &bull; Aspiring Tech Lead</p>
                  </div>
                  <p className="text-xs text-white/70 italic leading-relaxed font-serif">
                    "Listing assembly language, quantum state modeling, and Docker orchestration after completed coursework: typing 101. A bold, brave strategy that recruiters will instantly audit."
                  </p>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 bg-[#171416] py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-mono tracking-widest text-white/50 uppercase">
              {resumesCooked.toLocaleString()} RESUMES CURRENTLY IN THE OVEN
            </span>
          </div>
          <div className="text-[11px] font-mono text-white/35">
            &copy; {new Date().getFullYear()} ROASTER LABS INC. ALL BUZZWORDS REJECTED.
          </div>
        </div>
      </footer>

    </div>
  );
}
