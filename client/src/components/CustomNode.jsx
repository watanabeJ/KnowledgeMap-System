import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { FileText, Link2, Image, Paperclip } from 'lucide-react';

const CustomNode = ({ data, selected }) => {
  const hasContent = data.content?.text?.trim() || 
                     (data.content?.files && data.content.files.length > 0) || 
                     (data.content?.links && data.content.links.length > 0);

  const fileCount = data.content?.files?.length || 0;
  const linkCount = data.content?.links?.length || 0;

  return (
    <div className={`node-card ${selected ? 'ring-2 ring-blue-500' : ''} ${hasContent ? 'has-content' : ''}`}>
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white hover:!bg-blue-500"
      />
      
      <div className="node-card-title">
        {data.label || data.title || 'Untitled'}
      </div>
      
      {hasContent && (
        <div className="node-card-badge">
          {data.content?.text?.trim() && <FileText className="w-3 h-3" />}
          {fileCount > 0 && (
            <span className="flex items-center gap-1">
              <Paperclip className="w-3 h-3" />
              {fileCount}
            </span>
          )}
          {linkCount > 0 && (
            <span className="flex items-center gap-1">
              <Link2 className="w-3 h-3" />
              {linkCount}
            </span>
          )}
        </div>
      )}
      
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white hover:!bg-blue-500"
      />
    </div>
  );
};

export default memo(CustomNode);
