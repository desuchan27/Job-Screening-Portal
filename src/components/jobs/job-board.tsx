"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { Search, Filter, ChevronDown, ChevronUp } from "lucide-react";
import { JobCard } from "@/components/jobs/job-card";
import { Input } from "@/components/ui/input";
import type { JobPosting } from "@/types/job";

export function JobBoard({ jobs }: { jobs: JobPosting[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [jobStatusFilter, setJobStatusFilter] = useState<'all' | 'open' | 'closed'>("all");
  const [sortBy, setSortBy] = useState<'latest' | 'name' | 'soonest'>("latest");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showHeader, setShowHeader] = useState(true);

  // Two thresholds, so the header doesn't flicker while scrolling around a single point.
  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    if (currentScrollY < 30) {
      setShowHeader(true);
    } else if (currentScrollY > 80) {
      setShowHeader(false);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const filteredJobs = useMemo(() => {
    // The API decides when a job closes (end of the deadline day in Manila); the board only reads it.
    const isClosed = (job: JobPosting) => job.status === "CLOSED";
    let filtered = jobs;

    if (jobStatusFilter !== "all") {
      filtered = filtered.filter((job) => isClosed(job) === (jobStatusFilter === "closed"));
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        (job.qualifications && job.qualifications.some(qual => 
          qual.toLowerCase().includes(query)
        ))
      );
    }

    if (experienceFilter.trim()) {
      const expQuery = experienceFilter.toLowerCase();
      filtered = filtered.filter(job => {
        if (!job.qualifications) return false;
        return job.qualifications.some(qual => {
          const qualLower = qual.toLowerCase();
          return qualLower.includes('experience') ||
                 qualLower.includes('year') ||
                 qualLower.includes('minimum') ||
                 qualLower.includes('preferred') ||
                 qualLower.includes('entry') ||
                 qualLower.includes('senior') ||
                 qualLower.includes('junior') ||
                 qualLower.includes('graduate') ||
                 qualLower.includes('fresh');
        }) && job.qualifications.some(qual => 
          qual.toLowerCase().includes(expQuery)
        );
      });
    }

    filtered = [...filtered];
    filtered.sort((a, b) => {
      if (isClosed(a) !== isClosed(b)) {
        return isClosed(a) ? 1 : -1;
      }

      if (sortBy === 'name') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'soonest') {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      } else {
        // "Latest published" still lists open jobs closing soonest first; ties go to the newest post.
        if (!isClosed(a)) {
          if (a.deadline && b.deadline) {
            const deadlineDiff = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
            if (deadlineDiff !== 0) return deadlineDiff;
          }
          if (a.deadline && !b.deadline) return -1;
          if (!a.deadline && b.deadline) return 1;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        } else {
          if (!a.deadline && !b.deadline) return 0;
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        }
      }
    });

    return filtered;
  }, [jobs, searchQuery, experienceFilter, jobStatusFilter, sortBy]);

  return (
    <div className="min-h-screen bg-linear-to-b">
      <header className="bg-white/60 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className={`mb-6 transition-all duration-500 ease-out ${showHeader ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
            <h1 className="text-lg md:text-4xl font-bold text-accent">
              Jobs and Opportunities
            </h1>
            <p className="md:mt-2 text-sm text-gray-600">Join our team in providing compassionate healthcare to the community of Butuan and beyond.</p>
          </div>
          
          <div className="flex flex-col xl:flex-row items-end gap-4">
            <div className="flex flex-row gap-[0.5rem] w-full">
              <div className="flex-1 flex flex-col gap-2">
                <label htmlFor="job-search" className="text-sm font-medium text-gray-700">
                  Search
                </label>
                <Input
                  id="job-search"
                  placeholder="e.g. nurse, pharmacy, patient care"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClear={() => setSearchQuery("")}
                  leftIcon={<Search className="w-4 h-4" />}
                  variant="search"
                  size="md"
                  showClearButton={true}
                />
              </div>
              <div className="md:w-72 flex flex-col gap-2">
                <label htmlFor="experience-filter" className="text-sm font-medium text-gray-700">
                  Filter by Experience
                </label>
                <Input
                  id="experience-filter"
                  placeholder="e.g. 1 year, fresh graduate, minimum experience"
                  value={experienceFilter}
                  onChange={(e) => setExperienceFilter(e.target.value)}
                  onClear={() => setExperienceFilter("")}
                  leftIcon={<Filter className="w-4 h-4" />}
                  variant="search"
                  size="md"
                  showClearButton={true}
                />
              </div>
            </div>
            <div className={`flex flex-row gap-[0.5rem] w-full overflow-x-auto ${showMobileFilters ? 'flex' : 'hidden'} xl:flex`}>
              <div className="md:w-48 flex flex-col items-start gap-1">
                <label htmlFor="job-status" className="text-xs text-gray-700 whitespace-nowrap">Status:</label>
                <select
                  id="job-status"
                  value={jobStatusFilter}
                  onChange={e => setJobStatusFilter(e.target.value as 'all' | 'open' | 'closed')}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-accent focus:border-accent bg-white"
                >
                  <option value="all">All Jobs</option>
                  <option value="open">Open Jobs</option>
                  <option value="closed">Closed Jobs</option>
                </select>
              </div>
              <div className="md:w-56 flex flex-col items-start gap-1">
                <label htmlFor="sort-by" className="text-xs text-gray-700 whitespace-nowrap">Sort by:</label>
                <select
                  id="sort-by"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as 'latest' | 'name' | 'soonest')}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-accent focus:border-accent bg-white"
                >
                  <option value="latest">Latest published</option>
                  <option value="soonest">Soonest deadline</option>
                  <option value="name">Name (A-Z)</option>
                </select>
              </div>
            </div>
            <div className="block xl:hidden w-full">
              <button
                type="button"
                className="text-sm text-blue-600 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50 transition ml-auto"
                onClick={() => setShowMobileFilters(v => !v)}
              >
                More filters
                {showMobileFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {jobs.length === 0 && (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <svg
                className="mx-auto h-24 w-24 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <h3 className="mt-4 text-xl font-semibold text-gray-900">
                No job postings available
              </h3>
              <p className="mt-2 text-gray-600">
                Check back later for new opportunities!
              </p>
            </div>
          </div>
        )}

        {jobs.length > 0 && (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">
                {searchQuery || experienceFilter ? 'Search Results' : 'Available Positions'}
              </h2>
              <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-2 text-gray-600">
                <span>
                  {filteredJobs.length} {filteredJobs.length === 1 ? "position" : "positions"}{" "}
                  {searchQuery || experienceFilter ? 'found' : 'currently open'}
                </span>
                {(searchQuery || experienceFilter) && (
                  <>
                    <span className="hidden sm:inline">•</span>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setExperienceFilter('');
                        setJobStatusFilter('all');
                      }}
                      className="text-blue-600 hover:text-blue-700 text-sm underline"
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </div>
            </div>

            {filteredJobs.length === 0 && (searchQuery || experienceFilter) ? (
              <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
                  <Search className="w-full h-full" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No jobs found
                </h3>
                <p className="text-gray-600 mb-4">
                  No jobs match your search criteria. Try adjusting your search terms.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setExperienceFilter('');
                    setJobStatusFilter('all');
                  }}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View all jobs
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-[0.5rem]">
                {filteredJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="mt-20 bg-white/80 backdrop-blur-sm border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-600">
            © {new Date().getFullYear()} Job Screening Portal. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
