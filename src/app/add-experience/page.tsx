
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Star, Upload, Image as ImageIcon, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

const experienceSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  rating: z.number().min(1, "Please provide a rating.").max(5),
  media: z.any().optional(),
});

export default function AddExperiencePage() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof experienceSchema>>({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      title: "",
      description: "",
      rating: 0,
    },
  });
  
  const handleRatingClick = (newRating: number) => {
      setRating(newRating);
      form.setValue("rating", newRating, { shouldValidate: true });
  }

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("media", file);
    } else {
        setMediaPreview(null);
        toast({
            variant: "destructive",
            title: "Invalid File",
            description: "Please upload an image file."
        })
    }
  };

  function onSubmit(values: z.infer<typeof experienceSchema>) {
    console.log("Experience submitted:", values);
    toast({
      title: "Experience Shared",
      description: "Thank you for helping keep the community safe!",
    });
    form.reset();
    setRating(0);
    setMediaPreview(null);
  }

  return (
    <main className="container max-w-2xl py-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Share Your Experience</CardTitle>
          <CardDescription>
            Let others know about your safety experience to help them stay informed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'Unsafe alley at night' or 'Helpful police officer'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Share the details of your experience..."
                        className="resize-y min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How would you rate the safety of this experience?</FormLabel>
                     <FormControl>
                        <div 
                            className="flex items-center gap-2"
                            onMouseLeave={() => setHoverRating(0)}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={cn(
                                "w-8 h-8 cursor-pointer transition-colors",
                                (hoverRating >= star || rating >= star)
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-muted-foreground"
                              )}
                              onClick={() => handleRatingClick(star)}
                              onMouseEnter={() => setHoverRating(star)}
                            />
                          ))}
                        </div>
                      </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

               <FormItem>
                 <FormLabel>Upload Photo</FormLabel>
                  <FormControl>
                      <label htmlFor="media-upload" className="relative flex items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                        {mediaPreview ? (
                           <Image src={mediaPreview} alt="Media preview" layout="fill" className="object-contain rounded-lg p-2" />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-muted-foreground">
                            <Upload className="h-10 w-10 mb-2" />
                            <span className="text-base font-medium">Click to upload a photo</span>
                            <span className="text-sm">PNG, JPG, GIF up to 10MB</span>
                          </div>
                        )}
                      </label>
                  </FormControl>
                  <Input id="media-upload" type="file" className="hidden" accept="image/*" onChange={handleMediaChange} />
              </FormItem>
              
              <Button type="submit" className="w-full h-12 text-lg">
                <Send className="mr-2 h-5 w-5" />
                Submit Experience
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {/* Optional Reviews Section Placeholder */}
      <Card className="mt-8 bg-muted/50">
        <CardHeader>
          <CardTitle className="text-xl">Reviews</CardTitle>
          <CardDescription>This feature is coming soon. Other users will be able to comment on experiences.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                <div className="flex gap-3">
                    <Input placeholder="Was this helpful?" disabled/>
                    <Button disabled>Submit Review</Button>
                </div>
                <p className="text-sm text-center text-muted-foreground">No reviews yet.</p>
            </div>
        </CardContent>
      </Card>
    </main>
  );
}
