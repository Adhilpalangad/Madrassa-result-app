
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, GraduationCap } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ResultViewer from "@/components/student/ResultViewer";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [registerNumber, setRegisterNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerNumber.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const docRef = doc(db, "students", registerNumber.trim());
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.published) {
          setResult(data);
        } else {
          toast({
            variant: "destructive",
            title: "Result Not Found",
            description: "Result is not yet published for this register number.",
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Result Not Found",
          description: "No result found for the provided register number.",
        });
      }
    } catch (error) {
      console.error("Error fetching result:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch result. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-primary py-6 px-4 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <GraduationCap className="w-10 h-10 text-primary-foreground" />
          <h1 className="text-3xl font-bold text-primary-foreground">Madrasa Result Hub</h1>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 space-y-8">
        {!result ? (
          <div className="flex flex-col items-center justify-center py-12 md:py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Card className="w-full max-w-md border-none shadow-xl">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-primary">Student Portal</CardTitle>
                <p className="text-muted-foreground mt-2">Enter your Register Number to view marks</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSearch} className="space-y-4">
                  <div className="relative">
                    <Input
                      placeholder="e.g. REG-2024-001"
                      value={registerNumber}
                      onChange={(e) => setRegisterNumber(e.target.value)}
                      className="pl-10 h-12 text-lg border-2 focus:border-primary transition-all"
                      required
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-lg font-bold shadow-lg hover:shadow-xl transition-all"
                    disabled={loading}
                  >
                    {loading ? "Searching..." : "View Result"}
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            <div className="mt-12 text-center text-muted-foreground max-w-sm">
              <p>Results are published periodically. If your result is not showing, please contact the administration.</p>
            </div>
          </div>
        ) : (
          <ResultViewer result={result} onReset={() => setResult(null)} />
        )}
      </main>

      <footer className="bg-white border-t py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Madrasa Result Hub. All rights reserved.</p>
        <Button variant="link" className="text-xs mt-2" onClick={() => window.location.href='/admin/login'}>
          Admin Access
        </Button>
      </footer>
    </div>
  );
}
