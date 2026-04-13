import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  BookOpen, 
  Languages, 
  Copy, 
  Check, 
  Trees, 
  Dog, 
  Bird, 
  Heart, 
  Compass, 
  Wand2,
  Loader2,
  RefreshCw,
  Mic,
  MicOff,
  XCircle
} from "lucide-react";
import confetti from "canvas-confetti";
import { generateStory } from "@/src/lib/gemini";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const categories = [
  { id: "nature", label: "Nature", icon: Trees, color: "bg-green-100 text-green-600 border-green-200" },
  { id: "animal", label: "Animal", icon: Dog, color: "bg-orange-100 text-orange-600 border-orange-200" },
  { id: "bird", label: "Bird", icon: Bird, color: "bg-blue-100 text-blue-600 border-blue-200" },
  { id: "moral", label: "Moral", icon: Heart, color: "bg-red-100 text-red-600 border-red-200" },
  { id: "adventure", label: "Adventure", icon: Compass, color: "bg-purple-100 text-purple-600 border-purple-200" },
  { id: "fantasy", label: "Fantasy", icon: Sparkles, color: "bg-pink-100 text-pink-600 border-pink-200" },
];

const languages = [
  { id: "english", label: "English" },
  { id: "hindi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
];

// Speech Recognition Type Definitions
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: any) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export default function App() {
  const [language, setLanguage] = useState("english");
  const [category, setCategory] = useState("nature");
  const [story, setStory] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  // Voice states
  const [isRecording, setIsRecording] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setVoiceInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      // Set language for recognition
      if (language === "hindi") {
        recognitionRef.current.lang = "hi-IN";
      } else {
        recognitionRef.current.lang = "en-US";
      }
      
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setStory("");
    try {
      const result = await generateStory(category, language, voiceInput);
      setStory(result);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF69B4', '#87CEEB', '#98FB98', '#FFD700']
      });
    } catch (error) {
      console.error(error);
      setStory("Oh no! The magic wand is a bit tired. Let's try again in a moment!");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(story);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-100 via-white to-pink-50 p-4 md:p-8 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-8"
      >
        {/* Header */}
        <header className="text-center space-y-4">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
            className="inline-block"
          >
            <div className="bg-primary/10 p-4 rounded-full">
              <Wand2 className="w-12 h-12 text-primary" />
            </div>
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-primary">
            StorySpark
          </h1>
          <p className="text-muted-foreground text-lg max-w-lg mx-auto">
            Magic awaits! Choose your adventure and let the stories begin.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls */}
          <Card className="lg:col-span-1 border-2 border-primary/10 shadow-xl shadow-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-primary" />
                Settings
              </CardTitle>
              <CardDescription>Customize your magic tale</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Languages className="w-4 h-4" />
                  Language
                </label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="rounded-xl border-2">
                    <SelectValue placeholder="Select Language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.id} value={lang.id}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all duration-200 ${
                          isActive 
                            ? "border-primary bg-primary/5 scale-105 shadow-md" 
                            : "border-transparent hover:border-primary/20 hover:bg-muted/50"
                        }`}
                      >
                        <div className={`p-2 rounded-xl mb-2 ${cat.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice Input Section */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Mic className="w-4 h-4" />
                  Add Your Ideas
                </label>
                <div className="relative">
                  <div className={`p-4 rounded-2xl border-2 min-h-[100px] transition-all duration-300 ${isRecording ? 'border-red-400 bg-red-50 ring-4 ring-red-100' : 'border-primary/10 bg-muted/30'}`}>
                    {voiceInput ? (
                      <p className="text-sm leading-relaxed pr-8">{voiceInput}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        {isRecording ? "Listening to your magic words..." : "Tap the mic to tell me what should happen in the story!"}
                      </p>
                    )}
                    
                    {voiceInput && !isRecording && (
                      <button 
                        onClick={() => setVoiceInput("")}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}

                    {isRecording && (
                      <div className="absolute bottom-2 right-2 flex gap-1">
                        {[1, 2, 3].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ height: [4, 12, 4] }}
                            transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                            className="w-1 bg-red-400 rounded-full"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant={isRecording ? "destructive" : "outline"}
                  onClick={toggleRecording}
                  className="w-full rounded-xl border-2 py-6 font-bold"
                >
                  {isRecording ? (
                    <>
                      <MicOff className="mr-2 h-5 w-5" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-5 w-5" />
                      {voiceInput ? "Record Again" : "Start Recording"}
                    </>
                  )}
                </Button>
              </div>

              <Button 
                onClick={handleGenerate} 
                disabled={isLoading || isRecording}
                className="w-full py-6 text-lg font-bold rounded-2xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Casting Spell...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Generate Story
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Story Display */}
          <Card className="lg:col-span-2 border-2 border-primary/10 shadow-xl shadow-primary/5 overflow-hidden flex flex-col">
            <CardHeader className="border-b bg-muted/30">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Your Magical Story</CardTitle>
                  <CardDescription>Read and share your adventure</CardDescription>
                </div>
                {story && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyToClipboard}
                    className="rounded-xl border-2"
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span className="ml-2 hidden sm:inline">
                      {isCopied ? "Copied!" : "Copy"}
                    </span>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 relative min-h-[400px]">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4"
                  >
                    <div className="relative">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <Wand2 className="w-6 h-6 text-primary" />
                      </motion.div>
                    </div>
                    <p className="text-lg font-medium text-muted-foreground animate-pulse">
                      The magic is swirling...
                    </p>
                  </motion.div>
                ) : story ? (
                  <motion.div
                    key="story"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 md:p-8"
                  >
                    <Textarea
                      readOnly
                      value={story}
                      className="min-h-[400px] w-full resize-none border-none bg-transparent text-lg leading-relaxed focus-visible:ring-0 p-0"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4"
                  >
                    <div className="bg-muted p-6 rounded-3xl">
                      <BookOpen className="w-16 h-16 text-muted-foreground/50" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xl font-bold text-muted-foreground">
                        Ready for a story?
                      </p>
                      <p className="text-sm text-muted-foreground/70 max-w-xs">
                        Select a category and click generate to start your journey!
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <footer className="text-center py-8 text-muted-foreground/60 text-sm">
          <p>© {new Date().getFullYear()} StorySpark • Powered by Magic & AI</p>
        </footer>
      </motion.div>
    </div>
  );
}
