'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, Maximize2, ArrowLeft } from 'lucide-react';
import {
  PORTFOLIO_PROJECTS,
  type PortfolioProject,
  type ProjectCategory,
} from '@/lib/mohtedaei-data';
import { fetchPublishedPortfolioProjects } from '@/lib/mohtedaei-store';

const FILTER_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'جميع الأعمال' },
  { id: 'heritage', label: 'التراث والتحقيق' },
  { id: 'academic', label: 'الكتب العلمية' },
  { id: 'novel', label: 'الروايات والأدب' },
  { id: 'identity', label: 'أغلفة وهويات نشر' },
];

interface PortfolioShowcaseProps {
  onSelectProjectStyle: (category: Exclude<ProjectCategory, 'all'>, title: string) => void;
}

export default function PortfolioShowcase({
  onSelectProjectStyle,
}: PortfolioShowcaseProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>(PORTFOLIO_PROJECTS);
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublishedPortfolioProjects()
      .then((liveProjects) => {
        if (active && liveProjects && liveProjects.length > 0) {
          setProjects(liveProjects);
        }
      })
      .catch(() => {
        // Keep static defaults if Firestore is unreachable or unseeded
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section id="portfolio" className="py-16 lg:py-24 border-b border-slate-300/70 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1D4ED8] mb-2">
              نماذج حية من الإخراج والتنضيد
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0F17] text-balance">
              أعمال مختارة تُظهر توازن الصفحة وجودة الطباعة
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="تصفية نماذج الكتب"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F5F4F0] rounded-xl border border-slate-300/70"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0B0F17] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0B0F17]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const isFeatured = project.featured && activeFilter === 'all';
            return (
              <article
                key={project.id}
                className={`group flex flex-col bg-[#F5F4F0] border border-slate-300/80 rounded-2xl overflow-hidden hover:border-slate-400 transition-colors duration-150 ${
                  isFeatured ? 'lg:col-span-2' : 'lg:col-span-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`معاينة تفاصيل ${project.title}`}
                  className="relative w-full aspect-[16/10] bg-slate-200 overflow-hidden text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8]"
                >
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes={
                        isFeatured
                          ? '(max-width: 1024px) 100vw, 66vw'
                          : '(max-width: 1024px) 100vw, 33vw'
                      }
                      referrerPolicy="no-referrer"
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-300 ease-out"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[#ECEAE2] p-6 sm:p-8 flex flex-col justify-between border-b border-slate-300/80">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 border-b border-slate-300 pb-2">
                        <span>{project.specimenLines?.chapter}</span>
                        <span className="tabular-nums">١٤٢</span>
                      </div>
                      <div className="my-auto py-3">
                        <h4 className="font-display text-xl sm:text-2xl font-bold text-[#0B0F17] mb-3">
                          {project.specimenLines?.title}
                        </h4>
                        <p className="font-serif text-sm sm:text-base text-slate-700 leading-[1.85] line-clamp-3">
                          {project.specimenLines?.excerpt}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-300 text-xs font-serif text-slate-600">
                        {project.specimenLines?.footnote}
                      </div>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 w-9 h-9 rounded-lg bg-[#0B0F17]/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2.5 tabular-nums">
                      <span className="text-[#1D4ED8] font-semibold">
                        {project.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.trimSize}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.pages}</span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B0F17] leading-snug mb-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-right hover:text-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-300/70 flex items-center justify-between gap-4 text-xs text-slate-600">
                    <span className="truncate">{project.publisher}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 text-[#0B0F17] font-semibold hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>تفاصيل الإخراج</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-[#0B0F17]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="lightbox-title"
              className="relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden border border-slate-300 shadow-2xl my-auto"
            >
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
                <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span className="font-semibold text-[#1D4ED8]">
                    {selectedProject.categoryLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedProject.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedProject.publisher}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="إغلاق المعاينة"
                  className="w-10 h-10 rounded-lg text-slate-600 hover:text-[#0B0F17] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[360px] bg-slate-100">
                  {selectedProject.image ? (
                    <Image
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full bg-[#ECEAE2] p-8 flex flex-col justify-between">
                      <div className="flex justify-between text-xs font-mono text-slate-600 border-b border-slate-300 pb-2">
                        <span>{selectedProject.specimenLines?.chapter}</span>
                        <span className="tabular-nums">١٤٢</span>
                      </div>
                      <div className="my-8">
                        <h4 className="font-display text-2xl font-bold text-[#0B0F17] mb-4">
                          {selectedProject.specimenLines?.title}
                        </h4>
                        <p className="font-serif text-base text-slate-700 leading-[1.9]">
                          {selectedProject.specimenLines?.excerpt}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-300 text-xs font-serif text-slate-600">
                        {selectedProject.specimenLines?.footnote}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between bg-[#F5F4F0]">
                  <div>
                    <h3
                      id="lightbox-title"
                      className="font-display text-2xl font-bold text-[#0B0F17] leading-snug mb-3"
                    >
                      {selectedProject.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {selectedProject.summary}
                    </p>

                    <dl className="space-y-3 text-sm border-t border-slate-300/80 pt-4 tabular-nums">
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">القطع المعتمد</dt>
                        <dd className="font-medium text-[#0B0F17]">{selectedProject.trimSize}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">الحجم</dt>
                        <dd className="font-medium text-[#0B0F17]">{selectedProject.pages}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">الخطوط المستخدمة</dt>
                        <dd className="font-medium text-[#0B0F17] text-left">{selectedProject.fontUsed}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">الورق والتجليد</dt>
                        <dd className="font-medium text-[#0B0F17] text-left">{selectedProject.paperStock}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pt-2 border-t border-slate-300/80">
                        <dt className="text-slate-500">نسب الهوامش</dt>
                        <dd className="font-mono text-xs text-slate-800 text-left">
                          داخل {selectedProject.margins.inner} · خارج {selectedProject.margins.outer}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-300/80">
                    <button
                      type="button"
                      onClick={() => {
                        const cat = selectedProject.category;
                        const title = selectedProject.title;
                        setSelectedProject(null);
                        onSelectProjectStyle(cat, title);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors cursor-pointer"
                    >
                      <span>اطلب إخراجاً مشابهاً لكتابك</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
