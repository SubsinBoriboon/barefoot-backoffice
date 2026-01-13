'use client';

import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';

interface Slide {
  id: number;
  title: string;
  description: string;
  image: string | null;
}

export default function HomepagePage() {
  const [slides, setSlides] = useState<Slide[]>([
    { id: 1, title: '', description: '', image: null },
  ]);

  const addSlide = () => {
    setSlides([...slides, { id: slides.length + 1, title: '', description: '', image: null }]);
  };

  const removeSlide = (id: number) => {
    if (slides.length > 1) {
      setSlides(slides.filter(slide => slide.id !== id));
    }
  };

  const updateSlide = (id: number, field: keyof Slide, value: string | null) => {
    setSlides(slides.map(slide => 
      slide.id === id ? { ...slide, [field]: value } : slide
    ));
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6 max-w-4xl">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">BANNER</h2>
          
          <div className="space-y-8">
            {slides.map((slide, index) => (
              <div key={slide.id} className="border-b border-gray-200 pb-8 last:border-0">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">สไลด์ที่ {index + 1}</h3>
                  {slides.length > 1 && (
                    <button
                      onClick={() => removeSlide(slide.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      ลบสไลด์
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      หัวข้อ
                    </label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => updateSlide(slide.id, 'title', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      placeholder=""
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      คำบรรยาย
                    </label>
                    <textarea
                      rows={4}
                      value={slide.description}
                      onChange={(e) => updateSlide(slide.id, 'description', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-y"
                      placeholder=""
                    />
                  </div>

                  {/* Image */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      รูปภาพ<span className="text-red-500">*</span>
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      {slide.image ? (
                        <div className="space-y-2">
                          <img src={slide.image} alt="Preview" className="max-w-full h-auto mx-auto max-h-48" />
                          <button
                            onClick={() => updateSlide(slide.id, 'image', null)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            ลบรูปภาพ
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <input
                            type="file"
                            id={`file-${slide.id}`}
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (event) => {
                                  updateSlide(slide.id, 'image', event.target?.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                          <label
                            htmlFor={`file-${slide.id}`}
                            className="cursor-pointer inline-block"
                          >
                            <div className="text-gray-400 mb-2">
                              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <span className="text-sm text-gray-600">ยังไม่ได้เลือก</span>
                            <button
                              type="button"
                              className="mt-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 text-sm font-medium"
                            >
                              เลือกไฟล์
                            </button>
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Add Slide Button */}
            <button
              onClick={addSlide}
              className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center justify-center gap-2 font-medium"
            >
              <span>+</span>
              <span>เพิ่มสไลด์</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 mt-8">
            <Link
              href="/"
              className="px-6 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 font-medium"
            >
              ยกเลิก
            </Link>
            <button className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-medium">
              บันทึก
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
