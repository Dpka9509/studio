
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Star, Upload, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import { auth, db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { uploadImage } from "@/app/actions/cloudinary";

const experienceSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  rating: z.number().min(1, "Please provide a rating.").max(5),
  media: z.instanceof(File).optional(),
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

  async function onSubmit(values: z.infer<typeof experienceSchema>) {
    const user = auth.currentUser;
    if (!user) {
        toast({
            variant: "destructive",
            title: "Not Authenticated",
            description: "You must be logged in to share an experience.",
        });
        return;
    }

    try {
        let mediaUrl: string | null = null;
        if (values.media) {
            const formData = new FormData();
            formData.append('file', values.media);
            formData.append('folder', `experiences/${user.uid}`);
            mediaUrl = await uploadImage(formData);
        }

        const experienceDoc = await addDoc(collection(db, "experiences"), {
            authorId: user.uid,
            authorName: user.displayName || "Anonymous",
            authorAvatar: user.photoURL || "",
            title: values.title,
            description: values.description,
            rating: values.rating,
            mediaUrl: mediaUrl,
            createdAt: serverTimestamp(),
            likes: 0,
            comments: [],
            status: "New", // Default status for all new reports
        });

        // Create a notification for the new experience report
        await addDoc(collection(db, "notifications"), {
            type: "new_report",
            title: "New Incident Report",
            message: `A new report titled "${values.title}" was submitted by ${user.displayName || "Anonymous"}.`,
            userId: user.uid,
            experienceId: experienceDoc.id,
            createdAt: serverTimestamp(),
            read: false,
        });

        toast({
            title: "Experience Shared",
            description: "Thank you for helping keep the community safe!",
        });
        form.reset();
        setRating(0);
        setMediaPreview(null);
    } catch (error: any) {
        console.error("Error sharing experience:", error);
        toast({
            variant: "destructive",
            title: "Submission Error",
            description: error.message || "Could not share your experience.",
        });
    }
  }

  return (
    <main className="container max-w-2xl py-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Share Your Experience</CardTitle>
          <CardDescription>
            Share your experience to let others know about your safety experience to help them stay informed.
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
                      <Input placeholder="e.g., 'Unsafe alley at night' or 'Helpful police officer'" {...field} disabled={form.formState.isSubmitting} />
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
                        disabled={form.formState.isSubmitting}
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
                                  : "text-muted-foreground",
                                form.formState.isSubmitting && "cursor-not-allowed"
                              )}
                              onClick={() => !form.formState.isSubmitting && handleRatingClick(star)}
                              onMouseEnter={() => !form.formState.isSubmitting && setHoverRating(star)}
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
                      <label htmlFor="media-upload" className={cn(
                          "relative flex items-center justify-center w-full h-48 border-2 border-dashed rounded-lg bg-muted/50 transition-colors",
                          !form.formState.isSubmitting && "cursor-pointer hover:bg-muted"
                      )}>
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
                  <Input id="media-upload" type="file" className="hidden" accept="image/*" onChange={handleMediaChange} disabled={form.formState.isSubmitting}/>
              </FormItem>
              
              <Button type="submit" className="w-full h-12 text-lg" disabled={form.formState.isSubmitting}>
                <Send className="mr-2 h-5 w-5" />
                {form.formState.isSubmitting ? "Submitting..." : "Submit Experience"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
