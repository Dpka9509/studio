import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function EmergencyPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md m-4">
        <CardHeader>
          <CardTitle className="text-center">Emergency</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">
            Emergency contacts and information will go here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
