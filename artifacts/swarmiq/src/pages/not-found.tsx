import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground">
      <Card className="w-full max-w-md glass-panel border-destructive/20 mx-4">
        <CardContent className="pt-6 pb-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-destructive/10 mx-auto flex items-center justify-center mb-4 neon-glow-secondary">
            <AlertCircle className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="text-3xl font-display font-bold">404</h1>
          <p className="text-muted-foreground">System node not found. The route you requested does not exist on this network.</p>
          <div className="pt-4">
            <Link href="/">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 neon-glow">
                Return to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
