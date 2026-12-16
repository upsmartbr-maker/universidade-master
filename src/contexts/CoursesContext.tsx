"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import {
  Course,
  INITIAL_COURSES,
  loadCourses,
  saveCourses,
  generateId,
  CourseCategory,
} from "@/lib/legacy-store";

interface CoursesContextValue {
  courses: Course[];
  addCourse: (data: Omit<Course, "id" | "createdAt">) => void;
  updateCourse: (id: string, data: Partial<Omit<Course, "id">>) => void;
  deleteCourse: (id: string) => void;
  getCategoryCount: (cat: CourseCategory) => number;
}

const CoursesContext = createContext<CoursesContextValue | null>(null);

let cachedCourses: Course[] | null = null;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === "ume_admin_courses_v2") {
      cachedCourses = loadCourses();
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getSnapshot(): Course[] {
  if (cachedCourses === null) {
    cachedCourses = loadCourses();
  }
  return cachedCourses;
}

function getServerSnapshot(): Course[] {
  return INITIAL_COURSES;
}

function commitCourses(next: Course[]) {
  cachedCourses = next;
  saveCourses(next);
  emitChange();
}

export function CoursesProvider({ children }: { children: React.ReactNode }) {
  const courses = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addCourse = useCallback((data: Omit<Course, "id" | "createdAt">) => {
    const newCourse: Course = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString().split("T")[0],
    };
    commitCourses([...getSnapshot(), newCourse]);
  }, []);

  const updateCourse = useCallback(
    (id: string, data: Partial<Omit<Course, "id">>) => {
      commitCourses(
        getSnapshot().map((c) => (c.id === id ? { ...c, ...data } : c))
      );
    },
    []
  );

  const deleteCourse = useCallback((id: string) => {
    commitCourses(getSnapshot().filter((c) => c.id !== id));
  }, []);

  const getCategoryCount = useCallback(
    (cat: CourseCategory) =>
      courses.filter((c) => c.category === cat && c.status === "ativo").length,
    [courses]
  );

  return (
    <CoursesContext.Provider
      value={{
        courses,
        addCourse,
        updateCourse,
        deleteCourse,
        getCategoryCount,
      }}
    >
      {children}
    </CoursesContext.Provider>
  );
}

export function useCourses() {
  const ctx = useContext(CoursesContext);
  if (!ctx) throw new Error("useCourses must be used within CoursesProvider");
  return ctx;
}
