import React from 'react';

const templateStyles = {
  modern: {
    accent: 'bg-sky-600',
    heading: 'font-semibold tracking-tight'
  },
  'software-engineer': {
    accent: 'bg-indigo-600',
    heading: 'font-semibold tracking-tight'
  },
  'ats-friendly': {
    accent: 'bg-slate-900',
    heading: 'font-medium tracking-tight'
  },
  fresher: {
    accent: 'bg-emerald-600',
    heading: 'font-semibold tracking-tight'
  },
  creative: {
    accent: 'bg-amber-500',
    heading: 'font-bold tracking-tight'
  },
  'two-column': {
    accent: 'bg-cyan-600',
    heading: 'font-semibold tracking-tight'
  },
  executive: {
    accent: 'bg-violet-600',
    heading: 'font-semibold tracking-tight'
  }
};

const ResumePreview = ({ resume }) => {
  const template = templateStyles[resume.template] || templateStyles.modern;
  const { personalInfo, education, skills, projects, experience, certifications } = resume;
  const skillsList = skills.filter(Boolean);
  const sectionOrder = resume.sectionOrder?.length
    ? resume.sectionOrder
    : ['personal', 'education', 'skills', 'projects', 'experience', 'certifications'];

  return (
    <article id="resume-preview" className="overflow-hidden bg-white text-slate-900 dark:bg-white dark:text-slate-900">
      <header className="border-b border-slate-200 px-6 py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {personalInfo.profilePhoto ? (
              <img
                src={personalInfo.profilePhoto}
                alt={personalInfo.fullName || 'Profile'}
                className="h-20 w-20 rounded-2xl object-cover ring-1 ring-slate-200"
              />
            ) : (
              <div className={`flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold text-white ${template.accent}`}>
                {(personalInfo.fullName || 'U')
                  .split(' ')
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join('')}
              </div>
            )}

            <div>
              <div className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.35em] text-white ${template.accent}`}>
                {resume.template.replace('-', ' ')} template
              </div>
              <h3 className="mt-3 text-3xl font-bold leading-tight text-slate-950">{personalInfo.fullName || 'Your Name'}</h3>
              <p className="mt-1 text-sm text-slate-500">{personalInfo.email || 'you@example.com'}</p>
            </div>
          </div>

          <div className="space-y-1 text-sm text-slate-600 sm:text-right">
            <p>{personalInfo.phone || 'Phone number'}</p>
            <p>{personalInfo.address || 'Address'}</p>
            <p className="break-all">{personalInfo.linkedIn || 'LinkedIn profile'}</p>
            <p className="break-all">{personalInfo.github || 'GitHub profile'}</p>
          </div>
        </div>
      </header>

      <section className="space-y-0 px-6 py-7 md:px-8">
        <ResumeSection title="Professional Summary" headingClass={template.heading} accent={template.accent}>
          <p className="text-sm leading-7 text-slate-700">
            {personalInfo.summary || 'Generate a concise professional summary tailored to your target role.'}
          </p>
        </ResumeSection>

        <ResumeSection title="Career Objective" headingClass={template.heading} accent={template.accent}>
          <p className="text-sm leading-7 text-slate-700">
            {personalInfo.objective || 'Add a focused objective aligned with your career goals.'}
          </p>
        </ResumeSection>

        {sectionOrder.map((sectionId) => {
          if (sectionId === 'skills') {
            return (
              <ResumeSection key="skills" title="Skills" headingClass={template.heading} accent={template.accent}>
                <div className="flex flex-wrap gap-2">
                  {skillsList.length ? (
                    skillsList.map((skill) => (
                      <span key={skill} className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm leading-7 text-slate-700">List your core technical and professional skills here.</p>
                  )}
                </div>
              </ResumeSection>
            );
          }

          if (sectionId === 'education') {
            return (
              <ResumeSection key="education" title="Education" headingClass={template.heading} accent={template.accent}>
                <div className="space-y-4">
                  {education.filter((item) => item.degree || item.college).map((item, index) => (
                    <div key={`${item.degree}-${index}`} className="border-b border-slate-200 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-950">{item.degree || 'Degree'}</p>
                          <p className="text-sm text-slate-600">{item.college || 'College name'}</p>
                        </div>
                        <p className="text-sm text-slate-500">
                          {item.year || 'Year'}{item.cgpa ? ` | CGPA ${item.cgpa}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ResumeSection>
            );
          }

          if (sectionId === 'projects') {
            return (
              <ResumeSection key="projects" title="Projects" headingClass={template.heading} accent={template.accent}>
                <div className="space-y-4">
                  {projects.filter((item) => item.projectName || item.description).map((item, index) => (
                    <div key={`${item.projectName}-${index}`} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h4 className="font-semibold text-slate-950">{item.projectName || 'Project name'}</h4>
                        <div className="flex gap-2 text-xs font-semibold text-slate-500">
                          {item.githubLink ? <span>GitHub</span> : null}
                          {item.liveLink ? <span>Live</span> : null}
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-7 text-slate-700">{item.description || 'Project description goes here.'}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(item.technologies || []).filter(Boolean).map((tech) => (
                          <span key={tech} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ResumeSection>
            );
          }

          if (sectionId === 'experience') {
            return (
              <ResumeSection key="experience" title="Experience" headingClass={template.heading} accent={template.accent}>
                <div className="relative space-y-5 pl-4">
                  <div className="absolute left-[7px] top-1 h-[calc(100%-8px)] w-px bg-slate-300" />
                  {experience.filter((item) => item.title || item.company || item.description).map((item, index) => (
                    <div key={`${item.title}-${index}`} className="relative">
                      <span className={`absolute -left-4 top-2 h-3 w-3 rounded-full ring-4 ring-white ${template.accent}`} />
                      <div className="rounded-xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-950">{item.title || 'Role title'}</p>
                            <p className="text-sm text-slate-600">{item.company || 'Company'}</p>
                          </div>
                          <p className="text-sm text-slate-500">
                            {item.startDate || 'Start'} - {item.endDate || 'Present'}
                          </p>
                        </div>
                        <p className="mt-2 text-sm leading-7 text-slate-700">{item.description || 'Work impact and responsibilities.'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ResumeSection>
            );
          }

          if (sectionId === 'certifications') {
            return (
              <ResumeSection key="certifications" title="Certifications" headingClass={template.heading} accent={template.accent}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {certifications.filter((item) => item.name || item.issuer).map((item, index) => (
                    <div key={`${item.name}-${index}`} className="rounded-xl border border-slate-200 p-4">
                      <p className="font-semibold text-slate-950">{item.name || 'Certificate'}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {item.issuer || 'Issuer'}{item.year ? ` | ${item.year}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </ResumeSection>
            );
          }

          return null;
        })}
      </section>
    </article>
  );
};

const ResumeSection = ({ title, headingClass, accent, children }) => (
  <section className="mb-8 last:mb-0">
    <div className="mb-4 flex items-center gap-3">
      <div className={`h-2 w-10 rounded-full ${accent}`} />
      <h4 className={`text-sm uppercase tracking-[0.28em] text-slate-500 ${headingClass}`}>{title}</h4>
    </div>
    {children}
  </section>
);

export default ResumePreview;
