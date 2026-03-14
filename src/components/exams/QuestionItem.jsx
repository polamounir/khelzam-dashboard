import React from 'react';
import { Trash2, Plus, X, CheckCircle2, ImageIcon, Loader2 } from 'lucide-react';

const QuestionItem = ({ index, register, remove, watch, setValue, onImageUpload, isUploading, errors }) => {
  const type = watch(`questions.${index}.type`);
  const options = watch(`questions.${index}.options`) || [];
  const correctAnswer = watch(`questions.${index}.correctAnswer`);
  const score = watch(`questions.${index}.score`);
  const questionImage = watch(`questions.${index}.image`);

  const addOption = () => {
    setValue(`questions.${index}.options`, [...options, '']);
  };

  const removeOption = (optIndex) => {
    const newOptions = options.filter((_, i) => i !== optIndex);
    setValue(`questions.${index}.options`, newOptions);
    
    // Adjust correct answer if it was the removed option
    if (type === 'multiSelect' && Array.isArray(correctAnswer)) {
      setValue(`questions.${index}.correctAnswer`, correctAnswer.filter(val => val !== options[optIndex]));
    } else if (correctAnswer === options[optIndex]) {
      setValue(`questions.${index}.correctAnswer`, '');
    }
  };

  const toggleAnswer = (optIndex) => {
    const optionVal = options[optIndex];
    if (type === 'mcq' || type === 'trueFalse') {
      setValue(`questions.${index}.correctAnswer`, optionVal);
    } else if (type === 'multiSelect') {
      const current = Array.isArray(correctAnswer) ? correctAnswer : [];
      const isSelected = current.includes(optionVal);
      if (isSelected) {
        setValue(`questions.${index}.correctAnswer`, current.filter(val => val !== optionVal));
      } else {
        setValue(`questions.${index}.correctAnswer`, [...current, optionVal]);
      }
    }
  };

  const isSelected = (optIndex) => {
    const optionVal = options[optIndex];
    if (type === 'multiSelect') {
      return Array.isArray(correctAnswer) && correctAnswer.includes(optionVal);
    }
    return correctAnswer === optionVal;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group">
      <div className="bg-slate-50 px-6 py-3 flex items-center justify-between group-hover:bg-slate-100/50 transition-colors">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {index + 1}</span>
        <button 
          type="button"
          onClick={() => remove(index)}
          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Question Text</label>
            <input 
              {...register(`questions.${index}.text`)}
              className={`w-full px-4 py-2 bg-slate-50 border ${errors?.text ? 'border-red-300' : 'border-slate-200'} rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
              placeholder="What is..."
            />
            {errors?.text && <p className="mt-1 text-[10px] text-red-500">{errors.text.message}</p>}
          </div>
          <div className="md:col-span-1">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Score</label>
            <input 
              type="number"
              {...register(`questions.${index}.score`, { valueAsNumber: true })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
            <select 
              {...register(`questions.${index}.type`, {
                onChange: (e) => {
                  const val = e.target.value;
                  if (val === 'trueFalse') {
                    setValue(`questions.${index}.options`, ['True', 'False']);
                    setValue(`questions.${index}.correctAnswer`, 'True');
                  } else if (val === 'text') {
                    setValue(`questions.${index}.options`, []);
                    setValue(`questions.${index}.correctAnswer`, '');
                  } else if (val === 'multiSelect') {
                    setValue(`questions.${index}.correctAnswer`, []);
                  } else {
                    setValue(`questions.${index}.correctAnswer`, '');
                  }
                }
              })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            >
              <option value="mcq">MCQ (Single)</option>
              <option value="multiSelect">Multi-Select</option>
              <option value="trueFalse">True / False</option>
              <option value="text">Short Answer</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Question Image (Optional)</label>
          <div className="flex items-start gap-4">
            {questionImage ? (
              <div className="relative w-full aspect-video md:w-48 rounded-xl overflow-hidden border border-slate-200 group/img">
                <img src={questionImage} alt="Question" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setValue(`questions.${index}.image`, '')}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity text-white"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => document.getElementById(`q-img-${index}`).click()}
                className="w-full aspect-video md:w-48 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors"
                disabled={isUploading}
              >
                {isUploading ? <Loader2 className="w-6 h-6 animate-spin text-indigo-500" /> : <ImageIcon className="w-6 h-6 text-slate-400" />}
                <span className="text-xs text-slate-500 mt-2 font-medium">Click to upload image</span>
              </button>
            )}
            <input 
              id={`q-img-${index}`}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={onImageUpload}
            />
          </div>
        </div>

        {type !== 'text' ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Options & Answers</label>
            <div className="space-y-2">
              {options.map((opt, optIndex) => (
                <div key={optIndex} className="flex items-center gap-3 animate-in slide-in-from-left-2 duration-300">
                  <button
                    type="button"
                    onClick={() => toggleAnswer(optIndex)}
                    className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected(optIndex)
                        ? 'bg-indigo-500 border-indigo-500 text-white'
                        : 'border-slate-200 text-transparent'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <input 
                    {...register(`questions.${index}.options.${optIndex}`)}
                    disabled={type === 'trueFalse'}
                    className="flex-1 px-4 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={`Option ${optIndex + 1}`}
                  />
                  {type !== 'trueFalse' && options.length > 2 && (
                    <button 
                      type="button"
                      onClick={() => removeOption(optIndex)}
                      className="p-1.5 text-slate-300 hover:text-rose-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            {type !== 'trueFalse' && (
              <button
                type="button"
                onClick={addOption}
                className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Option
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Correct Answer</label>
            <input 
              {...register(`questions.${index}.correctAnswer`)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              placeholder="Enter the correct answer text..."
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionItem;
