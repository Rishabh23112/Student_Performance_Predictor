import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertTriangle,
    BarChart3,
    Brain,
    CheckCircle,
    CheckSquare,
    ChevronRight,
    FileText,
    Info,
    Layout,
    Play,
    Upload,
    X,
    Zap
} from 'lucide-react';
import { useState } from 'react';

// --- CONFIG ---
const getBackendUrl = () => {
    let url = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
    if (!url.startsWith("http")) {
        url = `https://${url}`;
    }
    if (!url.includes("localhost") && !url.includes("127.0.0.1") && !url.includes("onrender.com")) {
        url += ".onrender.com";
    }
    return url;
};

const BACKEND_URL = getBackendUrl();

// --- COMPONENTS ---

const NeoButton = ({ children, onClick, variant = "primary", className = "", size = "md", disabled = false }) => {
    const baseStyle = "font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary: "bg-[#A3E635] hover:bg-[#8CD524] text-black", // Lime
        secondary: "bg-[#C084FC] hover:bg-[#A855F7] text-black", // Purple
        danger: "bg-[#F472B6] hover:bg-[#E879F9] text-black", // Pink
        outline: "bg-white hover:bg-gray-100 text-black",
        dark: "bg-black text-white hover:bg-gray-800 shadow-[4px_4px_0px_0px_#A3E635]"
    };

    const sizes = {
        sm: "px-3 py-1 text-sm",
        md: "px-6 py-3 text-base",
        lg: "px-8 py-4 text-xl"
    };

    return (
        <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}>
            {children}
        </button>
    );
};

const NeoCard = ({ children, className = "", title, icon: Icon, color = "white" }) => {
    const bgColors = {
        white: "bg-white",
        yellow: "bg-[#FEF08A]",
        blue: "bg-[#BAE6FD]",
        pink: "bg-[#FBCFE8]"
    };

    return (
        <div className={`border-2 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${bgColors[color]} ${className}`}>
            {title && (
                <div className="flex items-center gap-3 mb-4 border-b-2 border-black pb-2">
                    {Icon && <Icon className="w-6 h-6" />}
                    <h3 className="font-bold text-xl uppercase tracking-tighter">{title}</h3>
                </div>
            )}
            {children}
        </div>
    );
};

const Badge = ({ children, color = "bg-gray-200" }) => (
    <span className={`px-2 py-1 border-2 border-black text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${color}`}>
        {children}
    </span>
);

const Modal = ({ isOpen, onClose, title, children, color = "bg-[#FFFDF5]" }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`w-full max-w-2xl ${color} border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-0 overflow-hidden relative`}
            >
                <div className="absolute top-4 right-4 z-10">
                    <button onClick={onClose} className="bg-white border-2 border-black p-1 hover:bg-red-100 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                {title && (
                    <div className="bg-[#C084FC] border-b-4 border-black p-4 flex justify-between items-center pr-16">
                        <h3 className="font-black text-xl flex items-center gap-2">{title}</h3>
                    </div>
                )}
                <div className="p-8 max-h-[80vh] overflow-y-auto">
                    {children}
                </div>
            </motion.div>
        </div>
    );
};

// --- SECTIONS ---

const LandingPage = ({ onStart, apiKey, setApiKey }) => (
    <div className="min-h-screen bg-[#FFFDF5] text-black font-sans flex flex-col relative overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

        <nav className="relative z-10 p-6 flex justify-between items-center border-b-2 border-black bg-white">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-black"></div>
                <h1 className="text-2xl font-black tracking-tighter">AI.Edu</h1>
            </div>
            {apiKey ? (
                <NeoButton variant="outline" size="sm" onClick={onStart}>Student Login</NeoButton>
            ) : (
                <div className="text-sm font-bold text-gray-500">API Key Required</div>
            )}
        </nav>

        <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center max-w-5xl mx-auto">
            <Badge color="bg-[#A3E635]">AI-POWERED ADAPTIVE LEARNING</Badge>
            <h1 className="text-6xl md:text-8xl font-black mt-6 mb-8 leading-[0.9] tracking-tighter">
                BREAK THE <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#F472B6] stroke-black" style={{ WebkitTextStroke: '2px black' }}>
                    FIXED SYLLABUS
                </span>
            </h1>
            <p className="text-xl md:text-2xl font-bold max-w-2xl mb-8 border-l-4 border-black pl-6 text-left">
                The system that adapts to you. Upload your answer sheet, get graded by AI, and receive a dynamic curriculum tailored to your exact weak spots.
            </p>

            <div className="flex flex-col gap-4 w-full max-w-md mx-auto mb-8">
                <label className="text-left font-bold">Enter Google Gemini API Key</label>
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="p-3 border-2 border-black font-mono shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-none transition-all"
                />
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                <NeoButton variant="dark" size="lg" onClick={onStart} disabled={!apiKey} className="flex items-center gap-2">
                    <Zap className="w-5 h-5" /> Launch Platform
                </NeoButton>
                <NeoButton variant="outline" size="lg" onClick={() => window.open('https://aistudio.google.com/app/apikey', '_blank')}>
                    Get API Key
                </NeoButton>
            </div>

            {/* Feature Tickers */}
            <div className="mt-20 flex gap-4 flex-wrap justify-center">
                {['AI Vision', 'Real-time Adaptation', 'Gamified Quizzes', 'Detailed Analytics'].map((tag, i) => (
                    <div key={i} className="bg-white border-2 border-black px-4 py-2 font-bold transform -rotate-2 hover:rotate-0 transition-transform">
                        {tag}
                    </div>
                ))}
            </div>
        </main>
    </div>
);

const QuizModal = ({ isOpen, onClose, quizData }) => {
    const [currentQ, setCurrentQ] = useState(0);
    const [selected, setSelected] = useState(null);
    const [showResult, setShowResult] = useState(false);
    const [score, setScore] = useState(0);

    if (!isOpen || !quizData || quizData.length === 0) return null;

    const handleOption = (idx) => {
        if (showResult) return;
        setSelected(idx);
        setShowResult(true);
        if (idx === parseInt(quizData[currentQ].options.indexOf(quizData[currentQ].correct_answer))) setScore(s => s + 1);
        // Note: Backend might send correct_answer as string. We need to match it.
        // If backend sends index, usage changes. Let's assume backend sends string "Option text".
        const correctText = quizData[currentQ].correct_answer;
        if (quizData[currentQ].options[idx] === correctText) {
            // Correct logic handled in display
        }
    };

    // Helper to check correctness since backend returns string answer
    const isCorrect = (idx) => quizData[currentQ].options[idx] === quizData[currentQ].correct_answer;

    const nextQ = () => {
        if (currentQ < quizData.length - 1) {
            setCurrentQ(c => c + 1);
            setSelected(null);
            setShowResult(false);
        } else {
            onClose();
            alert(`Quiz Complete! Score: ${score + (isCorrect(selected) ? 1 : 0)}/${quizData.length}`);
            setCurrentQ(0);
            setScore(0);
            setSelected(null);
            setShowResult(false);
        }
    };

    const qData = quizData[currentQ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={<><Brain className="w-6 h-6" /> REMEDIAL QUIZ</>}>
            <div className="border-b-4 border-black pb-4 mb-4 flex justify-between">
                <span className="font-bold">Question {currentQ + 1} of {quizData.length}</span>
            </div>

            <h4 className="text-2xl font-bold mb-8">{qData.question}</h4>

            <div className="grid gap-4">
                {qData.options.map((opt, idx) => {
                    let btnClass = "bg-white hover:bg-gray-100";
                    if (showResult) {
                        if (imgIsCorrect(idx)) btnClass = "bg-[#A3E635]"; // Correct
                        else if (idx === selected) btnClass = "bg-[#F472B6]"; // Wrong
                    }

                    function imgIsCorrect(i) {
                        return qData.options[i] === qData.correct_answer;
                    }

                    return (
                        <button
                            key={idx}
                            onClick={() => handleOption(idx)}
                            className={`w-full text-left p-4 border-2 border-black font-bold text-lg transition-all ${btnClass}`}
                        >
                            <div className="flex justify-between items-center">
                                <span>{String.fromCharCode(65 + idx)}. {opt}</span>
                                {showResult && imgIsCorrect(idx) && <CheckCircle className="w-6 h-6 text-black" />}
                                {showResult && idx === selected && !imgIsCorrect(idx) && <X className="w-6 h-6 text-black" />}
                            </div>
                        </button>
                    );
                })}
            </div>

            <AnimatePresence>
                {showResult && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="mt-6 bg-blue-100 border-2 border-black p-4"
                    >
                        <p className="font-bold mb-2">💡 Explanation:</p>
                        <p>{qData.explanation}</p>
                        <div className="mt-4 flex justify-end">
                            <NeoButton size="sm" onClick={nextQ}>Next Question <ChevronRight className="w-4 h-4 ml-1 inline" /></NeoButton>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Modal>
    );
};

// Details Modal for Weak Concepts
const GapDetailsModal = ({ isOpen, onClose, concept }) => {
    if (!isOpen || !concept) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Concept Gap Analysis" color="bg-[#FFE4E6]">
            <h4 className="text-2xl font-black mb-4">{concept.concept}</h4>
            <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="font-bold text-gray-500 text-sm mb-2">DIAGNOSIS</p>
                <p className="text-lg leading-relaxed">{concept.reason}</p>
            </div>
            <div className="mt-6 flex justify-end">
                <NeoButton onClick={onClose}>Understood</NeoButton>
            </div>
        </Modal>
    );
};

// Simple Markdown Parser for bold and bullets
const SimpleMarkdown = ({ text }) => {
    if (!text) return null;

    // Split by newlines
    const lines = text.split('\n').filter(line => line.trim());

    return (
        <ul className="list-disc pl-4 space-y-2 text-sm font-medium">
            {lines.map((line, i) => {
                // Remove existing markdown bullet pointers if present (to avoid double bullets with <ul>)
                const content = line.replace(/^[\*\-]\s+/, '');

                // Split by bold syntax **text**
                const parts = content.split(/(\*\*.*?\*\*)/g);

                return (
                    <li key={i}>
                        {parts.map((part, j) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                                return <strong key={j}>{part.slice(2, -2)}</strong>;
                            }
                            return part;
                        })}
                    </li>
                );
            })}
        </ul>
    );
};

const Dashboard = ({ onBack, apiKey }) => {
    const [file, setFile] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [results, setResults] = useState(null);
    const [syllabus, setSyllabus] = useState(null);
    const [quizData, setQuizData] = useState(null);
    const [quizOpen, setQuizOpen] = useState(false);

    // Gap Details State
    const [selectedGap, setSelectedGap] = useState(null);

    // Syllabus Checklist State
    const [checkedItems, setCheckedItems] = useState({});

    const handleDrop = async (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];

        if (!droppedFile) return;

        setAnalyzing(true);
        setResults(null);
        setSyllabus(null);
        setQuizData(null);
        setFile(droppedFile);

        const formData = new FormData();
        formData.append('file', droppedFile);

        try {
            // 1. Analyze Performance
            const analyzeRes = await fetch(`${BACKEND_URL}/analyze-performance`, {
                method: 'POST',
                headers: { 'x-api-key': apiKey },
                body: formData
            });
            if (!analyzeRes.ok) throw new Error("Analysis failed");
            const analysisData = await analyzeRes.json();
            setResults(analysisData);

            // 2. Generate Syllabus
            const syllabusRes = await fetch(`${BACKEND_URL}/generate-syllabus`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey
                },
                body: JSON.stringify({
                    weak_concepts: analysisData.weak_concepts,
                    scope_of_improvement: analysisData.scope_of_improvement
                })
            });
            if (syllabusRes.ok) {
                const syllabusData = await syllabusRes.json();
                setSyllabus(syllabusData.nodes);
            }

            // 3. Generate Quiz (Pre-fetch)
            const quizRes = await fetch(`${BACKEND_URL}/generate-quiz`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey
                },
                body: JSON.stringify({
                    weak_concepts: analysisData.weak_concepts
                })
            });
            if (quizRes.ok) {
                const qData = await quizRes.json();
                setQuizData(qData);
            }

        } catch (error) {
            console.error(error);
            alert(`Error: ${error.message}\nTrying to connect to: ${BACKEND_URL}\nPlease check API Key and if Backend is running.`);
            setFile(null); // Reset
        } finally {
            setAnalyzing(false);
        }
    };

    const reset = () => {
        setFile(null);
        setResults(null);
        setSyllabus(null);
        setQuizData(null);
    };

    const toggleCheck = (id) => {
        setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="min-h-screen bg-[#FFFDF5] text-black font-sans pb-20">
            <QuizModal isOpen={quizOpen} onClose={() => setQuizOpen(false)} quizData={quizData} />
            <GapDetailsModal isOpen={!!selectedGap} onClose={() => setSelectedGap(null)} concept={selectedGap} />

            {/* Navbar */}
            <nav className="sticky top-0 z-40 bg-white border-b-2 border-black px-6 py-4 flex justify-between items-center shadow-md">
                <div className="flex items-center gap-2 cursor-pointer" onClick={onBack}>
                    <div className="w-6 h-6 bg-black"></div>
                    <span className="font-black text-xl tracking-tighter">AI.Edu</span>
                </div>
                <div className="flex gap-4 items-center">
                    <NeoButton size="sm" variant="outline" onClick={onBack}>Back to Home</NeoButton>
                    <div className="hidden md:flex gap-2">
                        <Badge color="bg-[#BAE6FD]">Student: Alex</Badge>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">

                {/* LEFT COL: UPLOAD & RESULTS */}
                <div className="lg:col-span-5 space-y-8">

                    {/* UPLOAD SCANNER */}
                    <section>
                        <h2 className="text-2xl font-black mb-4 flex items-center gap-2">
                            <Upload className="w-6 h-6" /> INPUT SOURCE
                        </h2>

                        {!results && !analyzing ? (
                            <div
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={handleDrop}
                                onClick={() => document.getElementById('fileInput').click()}
                                className="group cursor-pointer relative h-64 border-4 border-dashed border-black bg-white flex flex-col items-center justify-center hover:bg-gray-50 transition-colors"
                            >
                                <input
                                    id="fileInput"
                                    type="file"
                                    className="hidden"
                                    onChange={handleDrop}
                                    accept=".pdf,.png,.jpg,.jpeg"
                                />
                                <div className="p-4 border-2 border-black bg-[#A3E635] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-1 group-hover:translate-y-1 group-hover:shadow-none transition-all">
                                    <FileText className="w-8 h-8" />
                                </div>
                                <p className="mt-6 font-bold text-lg">DROP ANSWER SHEET HERE</p>
                                <p className="text-sm text-gray-500 font-medium">(PDF, JPG, PNG)</p>
                            </div>
                        ) : analyzing ? (
                            <div className="relative h-64 border-4 border-black bg-black overflow-hidden flex flex-col items-center justify-center">
                                {/* Scanner Light Animation */}
                                <motion.div
                                    className="absolute top-0 left-0 w-full h-2 bg-[#A3E635] shadow-[0px_0px_20px_5px_rgba(163,230,53,0.5)] z-10"
                                    animate={{ top: ["0%", "100%", "0%"] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                />
                                <div className="text-[#A3E635] font-mono text-xl z-20 bg-black p-2 border border-[#A3E635]">
                                    ANALYZING STRUCTURE...
                                </div>
                                <div className="text-white/50 font-mono text-sm mt-2 z-20">
                                    DETECTING HANDWRITING PATTERNS
                                </div>
                            </div>
                        ) : (
                            <NeoCard color="white" title="Analysis Complete" icon={CheckCircle}>
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <p className="text-sm font-bold text-gray-500">FILE PROCESSED</p>
                                        <p className="font-bold text-lg truncate w-48">{file ? file.name : "Unknown"}</p>
                                    </div>
                                    <NeoButton size="sm" variant="outline" onClick={reset}>Reset</NeoButton>
                                </div>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-24 h-24 bg-black flex items-center justify-center rounded-full border-4 border-[#F472B6]">
                                        <span className="text-4xl font-black text-white">{results.score}</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-xl">GRADE: {results.grade || "B"}</p>
                                        <p className="text-sm font-medium leading-tight max-w-[200px]">{results.constructive_critique}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="bg-[#FEF08A] border-2 border-black p-3">
                                        <h4 className="font-black text-sm mb-2 flex items-center gap-2">
                                            <AlertTriangle className="w-4 h-4" /> SCOPE OF IMPROVEMENT
                                        </h4>
                                        <SimpleMarkdown text={results.scope_of_improvement} />
                                    </div>
                                </div>
                            </NeoCard>
                        )}
                    </section>

                    {/* WEAK CONCEPTS */}
                    {results && results.weak_concepts && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <h2 className="text-2xl font-black mb-4 flex items-center gap-2">
                                <BarChart3 className="w-6 h-6" /> DETECTED GAPS
                            </h2>
                            <p className="text-sm font-bold text-gray-500 mb-2">CLICK TO SEE DETAILS</p>
                            <div className="flex flex-wrap gap-3">
                                {results.weak_concepts.map((concept, i) => {
                                    // Handle both old (string) and new (object) format safely
                                    const name = typeof concept === 'string' ? concept : concept.concept;
                                    const reason = typeof concept === 'string' ? "Explanation not available." : concept.reason;

                                    return (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedGap({ concept: name, reason: reason })}
                                            className="px-4 py-2 border-2 border-black bg-[#F472B6] font-bold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all text-left"
                                        >
                                            {name} <Info className="inline w-4 h-4 ml-1 opacity-50" />
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}

                </div>

                {/* RIGHT COL: DYNAMIC SYLLABUS */}
                <div className="lg:col-span-7">
                    <section className="h-full flex flex-col">
                        <div className="flex justify-between items-end mb-4">
                            <h2 className="text-2xl font-black flex items-center gap-2">
                                <Layout className="w-6 h-6" /> DYNAMIC SYLLABUS
                            </h2>
                            {results && quizData && (
                                <NeoButton variant="primary" size="sm" onClick={() => setQuizOpen(true)} className="animate-pulse">
                                    <Play className="w-4 h-4 inline mr-1" /> Start Remedial Quiz
                                </NeoButton>
                            )}
                        </div>

                        <div className="flex-1 bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                            {!results ? (
                                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                                    <Layout className="w-16 h-16 mb-4" />
                                    <h3 className="text-2xl font-bold">AWAITING ANALYSIS</h3>
                                    <p>Upload a paper to generate your personalized learning tree.</p>
                                </div>
                            ) : (
                                <div className="space-y-0 relative">
                                    {/* Vertical Line */}
                                    <div className="absolute left-[27px] top-4 bottom-4 w-1 bg-black z-0"></div>

                                    {(!syllabus ? (
                                        <div className="ml-12 font-bold animate-pulse">Generated Syllabus...</div>
                                    ) : (syllabus.map((node, index) => (
                                        <motion.div
                                            key={node.id}
                                            initial={{ opacity: 0, x: -50 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="relative z-10 flex items-center gap-4 mb-8 last:mb-0"
                                        >
                                            {/* Status Icon / Checkbox */}
                                            <button
                                                onClick={() => toggleCheck(node.id)}
                                                className={`w-14 h-14 shrink-0 border-4 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer hover:scale-105 transition-transform ${checkedItems[node.id] ? 'bg-[#A3E635]' : 'bg-white'
                                                    }`}
                                            >
                                                {checkedItems[node.id] ? <CheckSquare className="w-8 h-8" /> : <span className="font-black text-xl">{index + 1}</span>}
                                            </button>

                                            {/* Content Card */}
                                            <div className={`flex-1 border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${checkedItems[node.id] ? 'opacity-50 grayscale' : 'bg-white'}`}>
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <span className="text-xs font-black uppercase px-2 py-0.5 border border-black mb-1 inline-block bg-[#BAE6FD]">
                                                            {node.topic}
                                                        </span>
                                                        <h4 className="font-bold text-lg leading-tight">{node.title}</h4>
                                                        <p className="text-sm mt-2 font-medium text-gray-600">{node.description}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>

            </main>
        </div>
    );
};

export default function App() {
    const [view, setView] = useState('landing'); // landing, dashboard
    const [apiKey, setApiKey] = useState('');

    return (
        <>
            {view === 'landing' ? (
                <LandingPage onStart={() => setView('dashboard')} apiKey={apiKey} setApiKey={setApiKey} />
            ) : (
                <Dashboard onBack={() => setView('landing')} apiKey={apiKey} />
            )}
        </>
    );
}
