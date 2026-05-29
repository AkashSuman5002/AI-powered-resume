import React, { useState } from 'react';
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import InputField from './InputField';
import ImageCropModal from './ImageCropModal';
import SectionCard from './SectionCard';
import TemplatePicker from './TemplatePicker';

const SECTION_LABELS = {
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  certifications: 'Certifications'
};

const SortableSectionItem = ({ id, label }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
    >
      {label}
    </li>
  );
};

const ResumeEditor = ({ resume, setResume, onGenerateSummary, onGenerateObjective, onImproveProject, onSuggestSkills, loadingMap }) => {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [photoToCrop, setPhotoToCrop] = useState('');
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

  const updatePersonalInfo = (field, value) => {
    setResume((current) => ({
      ...current,
      personalInfo: {
        ...current.personalInfo,
        [field]: value
      }
    }));
  };

  const updateCollectionItem = (section, index, field, value) => {
    setResume((current) => {
      const collection = [...current[section]];
      collection[index] = {
        ...collection[index],
        [field]: value
      };

      return {
        ...current,
        [section]: collection
      };
    });
  };

  const addCollectionItem = (section, emptyItem) => {
    setResume((current) => ({
      ...current,
      [section]: [...current[section], emptyItem]
    }));
  };

  const removeCollectionItem = (section, index) => {
    setResume((current) => ({
      ...current,
      [section]: current[section].filter((_, itemIndex) => itemIndex !== index)
    }));
  };

  const updateSkill = (index, value) => {
    setResume((current) => {
      const skills = [...current.skills];
      skills[index] = value;
      return { ...current, skills };
    });
  };

  const updateTechnologies = (index, value) => {
    setResume((current) => {
      const projects = [...current.projects];
      projects[index] = {
        ...projects[index],
        technologies: value.split(',').map((tech) => tech.trim())
      };
      return { ...current, projects };
    });
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoToCrop(reader.result);
      setIsCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleApplyPhotoCrop = (croppedDataUrl) => {
    updatePersonalInfo('profilePhoto', croppedDataUrl);
  };

  const handleRemovePhoto = () => {
    updatePersonalInfo('profilePhoto', '');
  };

  const handleSectionReorder = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    setResume((current) => {
      const oldIndex = current.sectionOrder.indexOf(active.id);
      const newIndex = current.sectionOrder.indexOf(over.id);

      return {
        ...current,
        sectionOrder: arrayMove(current.sectionOrder, oldIndex, newIndex)
      };
    });
  };

  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
      <div className="space-y-6">
        <SectionCard title="Resume Template" description="Choose a visual style that matches the story you want to tell.">
          <TemplatePicker value={resume.template} onChange={(template) => setResume((current) => ({ ...current, template }))} />
          <div className="mt-6">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Section order</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Drag to reorder resume sections in the live preview.</p>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSectionReorder}>
              <SortableContext items={resume.sectionOrder} strategy={verticalListSortingStrategy}>
                <ul className="mt-3 space-y-2">
                  {resume.sectionOrder.map((sectionId) => (
                    <SortableSectionItem key={sectionId} id={sectionId} label={SECTION_LABELS[sectionId] || sectionId} />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          </div>
        </SectionCard>

        <SectionCard title="Personal Information" description="Enter the contact details that appear at the top of the resume.">
          <div className="grid gap-4 md:grid-cols-2">
            <InputField label="Full Name" value={resume.personalInfo.fullName} onChange={(event) => updatePersonalInfo('fullName', event.target.value)} placeholder="Full name" />
            <InputField label="Email" type="email" value={resume.personalInfo.email} onChange={(event) => updatePersonalInfo('email', event.target.value)} placeholder="email@example.com" />
            <InputField label="Phone" value={resume.personalInfo.phone} onChange={(event) => updatePersonalInfo('phone', event.target.value)} placeholder="Phone number" />
            <InputField label="Address" value={resume.personalInfo.address} onChange={(event) => updatePersonalInfo('address', event.target.value)} placeholder="City, Country" />
            <InputField label="LinkedIn" value={resume.personalInfo.linkedIn} onChange={(event) => updatePersonalInfo('linkedIn', event.target.value)} placeholder="LinkedIn URL" />
            <InputField label="GitHub" value={resume.personalInfo.github} onChange={(event) => updatePersonalInfo('github', event.target.value)} placeholder="GitHub URL" />
            <InputField label="Profile Photo" type="file" accept="image/*" onChange={handlePhotoUpload} />
            <InputField label="Target Role" value={resume.personalInfo.role || ''} onChange={(event) => updatePersonalInfo('role', event.target.value)} placeholder="Frontend Developer" />
          </div>
          {resume.personalInfo.profilePhoto ? (
            <div className="mt-4 flex items-center gap-4">
              <img src={resume.personalInfo.profilePhoto} alt="Profile" className="h-20 w-20 rounded-full object-cover ring-2 ring-slate-200" />
              <button type="button" onClick={handleRemovePhoto} className="btn-secondary">
                Remove Photo
              </button>
            </div>
          ) : null}
          <div className="mt-4 grid gap-4">
            <InputField label="Professional Summary" as="textarea" rows="4" value={resume.personalInfo.summary} onChange={(event) => updatePersonalInfo('summary', event.target.value)} placeholder="Write a summary or generate one with AI" />
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={onGenerateSummary} className="btn-secondary" disabled={loadingMap.summary}>
                {loadingMap.summary ? 'Generating...' : 'Generate Summary'}
              </button>
              <button type="button" onClick={onGenerateObjective} className="btn-secondary" disabled={loadingMap.objective}>
                {loadingMap.objective ? 'Generating...' : 'Generate Objective'}
              </button>
            </div>
            <InputField label="Career Objective" as="textarea" rows="4" value={resume.personalInfo.objective} onChange={(event) => updatePersonalInfo('objective', event.target.value)} placeholder="Describe your career objective" />
          </div>
        </SectionCard>

        <SectionCard title="Education" description="Add one or more academic records.">
          <div className="space-y-4">
            {resume.education.map((item, index) => (
              <div key={`education-${index}`} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="grid gap-4 md:grid-cols-2">
                  <InputField label="Degree" value={item.degree} onChange={(event) => updateCollectionItem('education', index, 'degree', event.target.value)} />
                  <InputField label="College" value={item.college} onChange={(event) => updateCollectionItem('education', index, 'college', event.target.value)} />
                  <InputField label="Year" value={item.year} onChange={(event) => updateCollectionItem('education', index, 'year', event.target.value)} />
                  <InputField label="CGPA" value={item.cgpa} onChange={(event) => updateCollectionItem('education', index, 'cgpa', event.target.value)} />
                </div>
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => removeCollectionItem('education', index)} className="btn-secondary">
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => addCollectionItem('education', { degree: '', college: '', year: '', cgpa: '' })} className="btn-secondary">
              Add Education
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Skills" description="Add keyword-rich skills that match the roles you want.">
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              {resume.skills.map((skill, index) => (
                <div key={`skill-${index}`} className="flex gap-3">
                  <input className="input-base mt-0" value={skill} onChange={(event) => updateSkill(index, event.target.value)} placeholder={`Skill ${index + 1}`} />
                  <button type="button" onClick={() => removeCollectionItem('skills', index)} className="btn-secondary">
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => addCollectionItem('skills', '')} className="btn-secondary">
                Add Skill
              </button>
              <button type="button" onClick={onSuggestSkills} className="btn-secondary" disabled={loadingMap.skills}>
                {loadingMap.skills ? 'Suggesting...' : 'Suggest Skills from Projects'}
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Projects" description="Showcase the work that proves your ability to build and ship.">
          <div className="space-y-4">
            {resume.projects.map((project, index) => (
              <div key={`project-${index}`} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="grid gap-4 md:grid-cols-2">
                  <InputField label="Project Name" value={project.projectName} onChange={(event) => updateCollectionItem('projects', index, 'projectName', event.target.value)} />
                  <InputField label="GitHub Link" value={project.githubLink} onChange={(event) => updateCollectionItem('projects', index, 'githubLink', event.target.value)} />
                  <InputField label="Live Link" value={project.liveLink} onChange={(event) => updateCollectionItem('projects', index, 'liveLink', event.target.value)} />
                  <InputField label="Technologies Used" value={(project.technologies || []).join(', ')} onChange={(event) => updateTechnologies(index, event.target.value)} placeholder="React, Node.js, MongoDB" />
                </div>
                <div className="mt-4">
                  <InputField label="Description" as="textarea" rows="4" value={project.description} onChange={(event) => updateCollectionItem('projects', index, 'description', event.target.value)} placeholder="Describe the project impact" />
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={() => onImproveProject(index)} className="btn-secondary" disabled={loadingMap[`project-${index}`]}>
                    {loadingMap[`project-${index}`] ? 'Improving...' : 'Improve with AI'}
                  </button>
                  <button type="button" onClick={() => removeCollectionItem('projects', index)} className="btn-secondary">
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => addCollectionItem('projects', { projectName: '', description: '', technologies: [''], githubLink: '', liveLink: '' })} className="btn-secondary">
              Add Project
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Experience" description="Highlight internships, freelance work, and internships with measurable impact.">
          <div className="space-y-4">
            {resume.experience.map((item, index) => (
              <div key={`experience-${index}`} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="grid gap-4 md:grid-cols-2">
                  <InputField label="Title" value={item.title} onChange={(event) => updateCollectionItem('experience', index, 'title', event.target.value)} />
                  <InputField label="Company" value={item.company} onChange={(event) => updateCollectionItem('experience', index, 'company', event.target.value)} />
                  <InputField label="Start Date" value={item.startDate} onChange={(event) => updateCollectionItem('experience', index, 'startDate', event.target.value)} />
                  <InputField label="End Date" value={item.endDate} onChange={(event) => updateCollectionItem('experience', index, 'endDate', event.target.value)} />
                </div>
                <div className="mt-4">
                  <InputField label="Description" as="textarea" rows="4" value={item.description} onChange={(event) => updateCollectionItem('experience', index, 'description', event.target.value)} />
                </div>
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => removeCollectionItem('experience', index)} className="btn-secondary">
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => addCollectionItem('experience', { title: '', company: '', startDate: '', endDate: '', description: '' })} className="btn-secondary">
              Add Experience
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Certifications" description="List relevant certifications and short courses.">
          <div className="space-y-4">
            {resume.certifications.map((item, index) => (
              <div key={`certification-${index}`} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="grid gap-4 md:grid-cols-2">
                  <InputField label="Certification Name" value={item.name} onChange={(event) => updateCollectionItem('certifications', index, 'name', event.target.value)} />
                  <InputField label="Issuer" value={item.issuer} onChange={(event) => updateCollectionItem('certifications', index, 'issuer', event.target.value)} />
                  <InputField label="Year" value={item.year} onChange={(event) => updateCollectionItem('certifications', index, 'year', event.target.value)} />
                </div>
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => removeCollectionItem('certifications', index)} className="btn-secondary">
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => addCollectionItem('certifications', { name: '', issuer: '', year: '' })} className="btn-secondary">
              Add Certification
            </button>
          </div>
        </SectionCard>
      </div>
      </div>
      <ImageCropModal
        isOpen={isCropModalOpen}
        imageSrc={photoToCrop}
        onApply={handleApplyPhotoCrop}
        onClose={() => {
          setIsCropModalOpen(false);
          setPhotoToCrop('');
        }}
      />
    </>
  );
};

export default ResumeEditor;
