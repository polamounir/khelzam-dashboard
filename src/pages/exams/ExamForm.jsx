import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Plus, 
  FileText,
  Save, 
  ArrowLeft,
  Loader2,
  Upload,
  FileJson,
  FileSpreadsheet,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { createExam, fetchExamById, updateExam } from '../../store/slices/examSlice';
import { uploadImage } from '../../store/slices/adminSlice';

// Modular Components
import ExamGeneralInfo from '../../components/exams/ExamGeneralInfo';
import ExamBannerUpload from '../../components/exams/ExamBannerUpload';
import QuestionItem from '../../components/exams/QuestionItem';
import DraftResumeModal from '../../components/exams/DraftResumeModal';

const questionSchema = z.object({
  id: z.string().optional().nullable(),
  text: z.string().min(1, 'Question text is required'),
  type: z.enum(['mcq', 'multiSelect', 'trueFalse', 'text']),
  options: z.array(z.string()).optional().nullable().default([]),
  correctAnswer: z.union([z.string(), z.array(z.string())]).nullable().optional(),
  score: z.number().min(0, 'Score must be at least 0'),
  image: z.string().optional().nullable(),
});

const examSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  image: z.string().optional().nullable(),
  isDraft: z.boolean().optional().default(false),
  questions: z.array(questionSchema).min(1, 'At least one question is required'),
})

const ExamForm = ({ initialData }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const { loading: examLoading, currentExam } = useSelector((state) => state.exams);
  const [imagePreview, setImagePreview] = useState(initialData?.image || null);
  const [isUploading, setIsUploading] = useState(false);
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [pendingDraft, setPendingDraft] = useState(null);
  
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(examSchema),
    defaultValues: initialData || {
      title: '',
      description: '',
      startDate: '',
      endDate: '',
      image: '',
      isDraft: false,
      questions: [{ text: '', type: 'mcq', options: ['', ''], correctAnswer: '', score: 5, id: 'q' + Date.now() }],
    },
  });

  const isSubmittingRef = React.useRef(false);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  const formData = watch();

  React.useEffect(() => {
    if (id) {
      dispatch(fetchExamById(id));
    } else {
      // Load draft from localStorage only for new exams
      const savedDraft = localStorage.getItem('exam_creation_draft');
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          
          // Check if draft has actual data before prompting
          const hasData = draft.form?.title || draft.form?.description || (draft.form?.questions?.length > 1) || draft.form?.questions?.[0]?.text;
          
          if (hasData) {
            setPendingDraft(draft);
            setShowDraftModal(true);
          }
        } catch (e) {
          console.error('Failed to parse exam draft', e);
        }
      }
    }
  }, [dispatch, id]); // Removed reset from dependencies to avoid loop

  const handleResumeDraft = () => {
    if (pendingDraft) {
      reset(pendingDraft.form);
      if (pendingDraft.imagePreview) {
        setImagePreview(pendingDraft.imagePreview);
      }
      toast.success('Draft resumed');
    }
    setShowDraftModal(false);
    setPendingDraft(null);
  };

  const handleStartFresh = () => {
    localStorage.removeItem('exam_creation_draft');
    setShowDraftModal(false);
    setPendingDraft(null);
    toast.success('Started fresh');
  };

  // Save draft to localStorage
  React.useEffect(() => {
    if (!id && !isSubmittingRef.current) {
      const draft = {
        form: formData,
        imagePreview: imagePreview
      };
      localStorage.setItem('exam_creation_draft', JSON.stringify(draft));
    }
  }, [formData, imagePreview, id]);

  const normalizeType = (type) => {
    const t = (type || '').toLowerCase();
    if (t === 'multiselect') return 'multiSelect';
    if (t === 'truefalse') return 'trueFalse';
    return t || 'mcq';
  };

  React.useEffect(() => {
    if (currentExam && id) {
      const formattedExam = {
        ...currentExam,
        title: currentExam.title || '',
        description: currentExam.description || '',
        image: currentExam.image || '',
        isDraft: currentExam.isDraft || false,
        startDate: currentExam.startDate ? new Date(currentExam.startDate).toISOString().slice(0, 16) : '',
        endDate: currentExam.endDate ? new Date(currentExam.endDate).toISOString().slice(0, 16) : '',
        questions: (currentExam.questions || []).map(q => {
          const type = normalizeType(q.type);
          let correctAnswer = q.correctAnswer;
          
          if (!correctAnswer && Array.isArray(q.correctAnswers)) {
            correctAnswer = type === 'multiSelect' ? q.correctAnswers : q.correctAnswers[0];
          }

          if (type === 'multiSelect' && !Array.isArray(correctAnswer)) {
            correctAnswer = correctAnswer ? [correctAnswer] : [];
          } else if (type !== 'multiSelect' && Array.isArray(correctAnswer)) {
            correctAnswer = Array.isArray(correctAnswer) ? correctAnswer[0] : (correctAnswer || '');
          }

          return {
            ...q,
            id: q.id || q._id || 'q' + Math.random().toString(36).substr(2, 9),
            text: q.text || '',
            type,
            correctAnswer: correctAnswer || (type === 'multiSelect' ? [] : ''),
            score: parseInt(q.score) || 5,
            options: Array.isArray(q.options) ? q.options : (type === 'trueFalse' ? ['True', 'False'] : []),
            image: q.image || ''
          };
        })
      };
      reset(formattedExam);
      setImagePreview(formattedExam.image);
    }
  }, [currentExam, id, reset]);

  const onSubmit = async (data) => {
    isSubmittingRef.current = true;
    try {
      const formattedData = {
        ...data,
        description: data.description || '',
        image: data.image || '',
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
        questions: data.questions.map((q, idx) => ({
          ...q,
          text: q.text || '',
          image: q.image || '',
          id: q.id || `q${idx + 1}_${Date.now()}`
        }))
      };

      let result;
      if (id) {
        result = await dispatch(updateExam({ id, examData: formattedData }));
      } else {
        result = await dispatch(createExam(formattedData));
      }

      if (id ? updateExam.fulfilled.match(result) : createExam.fulfilled.match(result)) {
        toast.success(`Exam ${id ? 'updated' : 'created'} successfully!`);
        // Force cleanup of draft
        localStorage.removeItem('exam_creation_draft');
        isSubmittingRef.current = false; // Reset just in case but we are navigating anyway
        navigate('/exams');
      } else {
        isSubmittingRef.current = false;
        toast.error(result.payload || 'Failed to save exam');
      }
    } catch (error) {
      isSubmittingRef.current = false;
      toast.error('An unexpected error occurred');
    }
  };

  const resetAll = () => {
    if (window.confirm('Are you sure you want to reset the entire form? This will clear all data and the saved draft.')) {
      reset({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        image: '',
        isDraft: false,
        questions: [{ text: '', type: 'mcq', options: ['', ''], correctAnswer: '', score: 5, id: 'q' + Date.now() }],
      });
      setImagePreview(null);
      localStorage.removeItem('exam_creation_draft');
      toast.success('Form reset successfully');
    }
  };

  const resetQuestions = () => {
    if (window.confirm('Are you sure you want to remove all questions? General information will be kept.')) {
      // Use setValue with questions array directly
      setValue('questions', [{ text: '', type: 'mcq', options: ['', ''], correctAnswer: '', score: 5, id: 'q' + Date.now() }]);
      toast.success('Questions cleared');
    }
  };

  const validateImage = (file) => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error('Image size must be less than 5MB');
      return false;
    }
    return true;
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!validateImage(file)) return;

      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);

      setIsUploading(true);
      const result = await dispatch(uploadImage(file));
      setIsUploading(false);

      if (uploadImage.fulfilled.match(result)) {
        toast.success('Image uploaded successfully!');
        const imageUrl = result.payload.imageUrl || result.payload.url || result.payload.data?.url || result.payload;
        setValue('image', imageUrl);
      } else {
        toast.error(result.payload || 'Failed to upload image');
      }
    }
  };

  const handleQuestionImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!validateImage(file)) return;

      setIsUploading(true);
      const result = await dispatch(uploadImage(file));
      setIsUploading(false);

      if (uploadImage.fulfilled.match(result)) {
        const imageUrl = result.payload.imageUrl || result.payload.url || result.payload.data?.url || result.payload;
        setValue(`questions.${index}.image`, imageUrl);
        toast.success('Question image uploaded!');
      } else {
        toast.error(result.payload || 'Failed to upload image');
      }
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setValue('image', '');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      try {
        let importedQuestions = [];
        let examDetails = {};

        if (file.name.endsWith('.json')) {
          const data = JSON.parse(content);
          if (data.questions && Array.isArray(data.questions)) {
            examDetails = { ...data };
            delete examDetails.questions;
            importedQuestions = data.questions;
          } else if (Array.isArray(data)) {
            importedQuestions = data;
          }
        } else if (file.name.endsWith('.csv')) {
          const lines = content.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
          importedQuestions = lines.slice(1).filter(line => line.trim()).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            const q = {};
            headers.forEach((header, i) => {
              if (header === 'options') {
                q[header] = values[i] ? values[i].split(';').map(o => o.trim()) : [];
              } else if (header === 'score') {
                q[header] = parseInt(values[i]) || 5;
              } else if (header === 'correctanswer') {
                if (values[i]?.startsWith('[') && values[i]?.endsWith(']')) {
                   try { q.correctAnswer = JSON.parse(values[i].replace(/'/g, '"')); }
                   catch(e) { q.correctAnswer = values[i]; }
                } else if (values[i]?.includes(';')) {
                  q.correctAnswer = values[i].split(';').map(v => v.trim());
                } else {
                  q.correctAnswer = values[i];
                }
              } else {
                q[header === 'correctanswer' ? 'correctAnswer' : header] = values[i];
              }
            });
            return q;
          });
        }

        // --- VALIDATION LOGIC ---
        const validTypes = ['mcq', 'multiSelect', 'trueFalse', 'text'];
        const normalizedValidTypes = validTypes.map(t => t.toLowerCase());
        const errors = [];

        const validatedQuestions = importedQuestions.map((q, index) => {
          const qNum = index + 1;
          if (!q.text) errors.push(`Question ${qNum}: Missing text`);
          
          const rawType = (q.type || '').toLowerCase();
          if (!normalizedValidTypes.includes(rawType)) {
            errors.push(`Question ${qNum}: Invalid type "${q.type}". Must be one of: ${validTypes.join(', ')}`);
          }

          const type = normalizeType(rawType);

          if (['mcq', 'multiSelect'].includes(type)) {
            if (!q.options || q.options.length < 2) {
              errors.push(`Question ${qNum}: ${type} requires at least 2 options`);
            }
          }

          if (q.correctAnswer === undefined || q.correctAnswer === '') {
            errors.push(`Question ${qNum}: Missing correct answer`);
          }

          return {
            ...q,
            id: q.id || 'q' + Math.random().toString(36).substr(2, 9),
            type: normalizeType(type),
            score: parseInt(q.score) || 5,
            options: q.options || (normalizeType(type) === 'trueFalse' ? ['True', 'False'] : [])
          };
        });

        if (errors.length > 0) {
          toast.error(
            <div className="max-h-60 overflow-y-auto">
              <p className="font-bold mb-1">Import Failed:</p>
              <ul className="text-xs list-disc pl-4">
                {errors.slice(0, 5).map((err, i) => <li key={i}>{err}</li>)}
                {errors.length > 5 && <li>...and {errors.length - 5} more</li>}
              </ul>
            </div>,
            { duration: 5000 }
          );
          return;
        }

        // Apply changes
        if (Object.keys(examDetails).length > 0) {
          reset({
            ...formData,
            ...examDetails,
            questions: validatedQuestions
          });
          if (examDetails.image) setImagePreview(examDetails.image);
        } else {
          setValue('questions', validatedQuestions);
        }
        
        toast.success(`Successfully imported ${validatedQuestions.length} questions!`);

      } catch (err) {
        console.error(err);
        toast.error('Critical failure parsing file. Check format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="pb-32 animate-in fade-in duration-500">
      <DraftResumeModal 
        isOpen={showDraftModal}
        onResume={handleResumeDraft}
        onStartFresh={handleStartFresh}
      />
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/exams')}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {id ? 'Edit Exam' : 'Create New Exam'}
            </h1>
            <p className="text-slate-500">Define exam details and add questions.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="file"
            id="bulk-upload"
            className="hidden"
            accept=".csv, .json"
            onChange={handleFileUpload}
          />
          <label
            htmlFor="bulk-upload"
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all cursor-pointer shadow-sm group"
          >
            <Upload className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
            Bulk Upload (CSV/JSON)
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1 space-y-6">
          <ExamGeneralInfo register={register} errors={errors} />
          <ExamBannerUpload 
            imagePreview={imagePreview} 
            isUploading={isUploading} 
            onImageChange={handleImageChange}
            onRemoveImage={removeImage}
          />
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            {fields.map((field, index) => (
              <QuestionItem 
                key={field.id}
                index={index}
                register={register}
                remove={remove}
                watch={watch}
                setValue={setValue}
                onImageUpload={(e) => handleQuestionImageUpload(index, e)}
                isUploading={isUploading}
                errors={errors.questions?.[index]}
              />
            ))}
          </div>

          {fields.length === 0 && (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
              <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">No questions added yet.</p>
              <button 
                type="button"
                onClick={() => append({ text: '', type: 'mcq', options: ['', ''], correctAnswer: '', score: 5, id: 'q' + Date.now() })}
                className="text-indigo-600 text-sm font-semibold mt-2 hover:underline"
              >
                Add your first question
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Footer Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-t border-slate-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => append({ text: '', type: 'mcq', options: ['', ''], correctAnswer: '', score: 5, id: 'q' + Date.now() })}
              className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-5 py-2.5 rounded-xl font-bold transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Question
            </button>
            
            {!id && (
              <div className="hidden md:flex items-center gap-2 text-slate-400 text-xs font-medium bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Draft Saved Locally
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={resetQuestions}
              className="flex items-center gap-2 text-slate-600 hover:text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-xl font-bold transition-all text-sm group"
            >
              <RotateCcw className="w-4 h-4 text-slate-400 group-hover:text-red-500 transition-colors" />
              Clear Questions
            </button>
            
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-2 text-slate-600 hover:text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-xl font-bold transition-all text-sm group"
            >
              <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-red-500 transition-colors" />
              Reset All
            </button>

            <button 
              onClick={handleSubmit(onSubmit)}
              disabled={examLoading || isUploading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 text-sm"
            >
              {examLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {id ? 'Update Exam' : 'Create Exam'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamForm;
