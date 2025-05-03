import { useAppContext } from "@/context/AppContext";

export default function TopicFilter() {
  const { topics, selectedTopicId, setSelectedTopicId } = useAppContext();
  
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Filter by topic:</span>
        <button 
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            selectedTopicId === null 
              ? "bg-primary-100 text-primary-700" 
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
          onClick={() => setSelectedTopicId(null)}
        >
          All
        </button>
        {topics.map((topic) => (
          <button 
            key={topic.id}
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              selectedTopicId === topic.id 
                ? "bg-primary-100 text-primary-700" 
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            onClick={() => setSelectedTopicId(topic.id)}
            style={selectedTopicId === topic.id ? undefined : { backgroundColor: `${topic.color}10`, color: topic.color }}
          >
            {topic.name}
          </button>
        ))}
      </div>
    </div>
  );
}
