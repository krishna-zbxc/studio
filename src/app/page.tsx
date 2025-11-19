"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus, Pencil, Trash2, Search, Sun, Moon, X as ClearIcon } from "lucide-react";
import { format } from 'date-fns';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { NoteForm } from "@/components/NoteForm";
import type { Note } from "@/lib/types";
import ReactMarkdown from 'react-markdown';

type NoteFormData = Omit<Note, "id" | "createdAt" | "updatedAt">;
type Theme = "light" | "dark";

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const storedTheme = localStorage.getItem("theme") as Theme | null;
      if (storedTheme) {
        setTheme(storedTheme);
      }
    }
  }, [isClient]);
  
  useEffect(() => {
    if(isClient) {
      try {
        const storedNotes = localStorage.getItem("notes");
        if (storedNotes) {
          setNotes(JSON.parse(storedNotes, (key, value) => {
            if (key === 'createdAt' || key === 'updatedAt') {
              return new Date(value);
            }
            return value;
          }));
        } else {
          setNotes([
            {
              id: '1',
              title: 'Welcome to Green Notes!',
              content: 'This is a simple and intuitive note-taking app for quickly jotting down thoughts. You can create new notes, edit existing ones, and delete them. Your notes are saved in your browser, so they will be here when you come back!\n\n**Markdown is supported!**\n\n- Create lists\n- **Bold** text\n- *Italicize* text',
              createdAt: new Date(),
              updatedAt: new Date(),
              tags: ['welcome', 'guide']
            },
          ]);
        }
      } catch (error) {
        console.error("Failed to load notes from localStorage", error);
        setNotes([]);
      }
    }
  }, [isClient]);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("notes", JSON.stringify(notes));
    }
  }, [notes, isClient]);

  useEffect(() => {
    if (isClient) {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem("theme", theme);
    }
  }, [theme, isClient]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const filteredNotes = useMemo(() => {
    let tempNotes = notes;

    if (activeTag) {
      tempNotes = tempNotes.filter(note => note.tags?.includes(activeTag));
    }

    if (searchQuery) {
      tempNotes = tempNotes.filter(
        (note) =>
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return tempNotes;
  }, [notes, searchQuery, activeTag]);

  const sortedNotes = useMemo(() => {
    return [...filteredNotes].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [filteredNotes]);
  
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach(note => {
      note.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [notes]);

  const handleOpenSheet = (note: Note | null) => {
    setEditingNote(note);
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = (data: NoteFormData) => {
    if (editingNote) {
      setNotes(
        notes.map((note) =>
          note.id === editingNote.id ? { ...note, ...data, updatedAt: new Date() } : note
        )
      );
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setNotes([newNote, ...notes]);
    }
    handleCloseSheet();
  };
  
  const handleDeleteClick = (note: Note) => {
    setNoteToDelete(note);
  };

  const handleConfirmDelete = () => {
    if (noteToDelete) {
      setNotes(notes.filter((note) => note.id !== noteToDelete.id));
      setNoteToDelete(null);
    }
  };

  const handleTagClick = (tag: string) => {
    if (activeTag === tag) {
      setActiveTag(null);
    } else {
      setActiveTag(tag);
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-20 items-center justify-between gap-4 p-4">
          <h1 className="text-2xl font-bold text-primary-foreground font-headline tracking-tight sm:text-3xl">
            Green Notes
          </h1>
          <div className="flex flex-1 items-center gap-2 justify-end">
             <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search notes..."
                className="pl-10"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setSearchQuery('')}>
                  <ClearIcon className="h-4 w-4" />
                </Button>
              )}
            </div>
            <Button onClick={toggleTheme} variant="outline" size="icon">
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Button onClick={() => handleOpenSheet(null)} variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" /> New Note
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6">
        <div className="mb-6 flex flex-wrap gap-2">
          {allTags.map(tag => (
            <Badge 
              key={tag} 
              variant={activeTag === tag ? 'default' : 'secondary'}
              onClick={() => handleTagClick(tag)}
              className="cursor-pointer"
            >
              {tag}
            </Badge>
          ))}
          {activeTag && (
            <Button variant="ghost" size="sm" onClick={() => setActiveTag(null)}>
              Clear filter
            </Button>
          )}
        </div>

        {sortedNotes.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedNotes.map((note) => (
              <Card key={note.id} className="flex flex-col transition-all duration-300 ease-in-out hover:shadow-lg dark:hover:shadow-primary/10">
                <CardHeader>
                  <CardTitle className="font-headline">{note.title}</CardTitle>
                  <CardDescription>
                    Updated {format(note.updatedAt, "PPp")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                   <div className="prose prose-sm dark:prose-invert prose-p:my-2 prose-ul:my-2 prose-ol:my-2 line-clamp-6">
                    <ReactMarkdown>{note.content}</ReactMarkdown>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col items-start gap-2 pt-4">
                  <div className="flex flex-wrap gap-2">
                    {note.tags?.map(tag => (
                      <Badge key={tag} variant="outline" onClick={() => handleTagClick(tag)} className="cursor-pointer">{tag}</Badge>
                    ))}
                  </div>
                  <div className="flex w-full justify-end gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenSheet(note)}
                    >
                      <Pencil className="mr-2 h-4 w-4" /> Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteClick(note)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-24 text-center">
            <h3 className="text-xl font-semibold tracking-tight text-muted-foreground">
              No notes found
            </h3>
            <p className="text-muted-foreground">
              {searchQuery || activeTag ? "Try a different search or clear the filter." : 'Click "New Note" to jot down your thoughts.'}
            </p>
          </div>
        )}
      </main>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-headline">{editingNote ? "Edit Note" : "Create a New Note"}</SheetTitle>
            <SheetDescription>
              {editingNote ? "Make changes to your note." : "Fill in the details for your new note."}
            </SheetDescription>
          </SheetHeader>
          <div className="py-4">
             <NoteForm
                onSubmit={handleSaveNote}
                onCancel={handleCloseSheet}
                note={editingNote}
              />
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!noteToDelete} onOpenChange={(open) => !open && setNoteToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              note titled "{noteToDelete?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
