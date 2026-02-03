import Link from "next/link";
import { BookOpen, GraduationCap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900 px-4">
      <div className="max-w-2xl w-full text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">
          Welcome to Learning Platform
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Choose how you want to get started
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
        {/* Teacher Option */}
        <Link
          href="/sign-up?role=teacher"
          className="group relative flex flex-col items-center p-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-400"
        >
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <GraduationCap className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
            I am a Teacher
          </h2>
          <p className="text-center text-zinc-600 dark:text-zinc-400 text-sm">
            Create courses, manage students, and track progress
          </p>
        </Link>

        {/* Learner Option */}
        <Link
          href="/sign-up?role=learner"
          className="group relative flex flex-col items-center p-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 border border-zinc-200 dark:border-zinc-800 hover:border-green-500 dark:hover:border-green-400"
        >
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <BookOpen className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
            I am a Learner
          </h2>
          <p className="text-center text-zinc-600 dark:text-zinc-400 text-sm">
            Access courses, learn at your own pace, and grow
          </p>
        </Link>
      </div>

      <div className="mt-12 text-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            Sign in
          </Link>
        </p>
      </div>

      <div className="mt-8 text-xs text-zinc-500 dark:text-zinc-500">
        Admin accounts are created manually. Contact support for access.
      </div>
    </div>
  );
}
