'use client';

import React, { useState } from 'react';
import TagManager from '@/components/tasks/TagManager';

const TagManagerDemoPage = () => {
  const [tags, setTags] = useState<string[]>(['react', 'frontend']);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tag Manager Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Interactive demo of the animated tag management system
          </p>

          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                Basic Tag Manager
              </h2>
              <TagManager
                tags={tags}
                onTagsChange={setTags}
                placeholder="Add tags (press Enter or comma to add)..."
              />
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">
                Current Tags:
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.length > 0 ? (
                  tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 italic">
                    No tags added yet
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={() => setTags([])}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-200"
              >
                Clear All Tags
              </button>
              <button
                onClick={() => setTags(['demo', 'example'])}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200"
              >
                Load Demo Tags
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TagManagerDemoPage;