import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// shared modal for creating a new collection or renaming an existing one
function CollectionNameModal(props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  // sync initial input value whenever modal opens
  useEffect(() => {
    if (props.isOpen) {
      setName(props.initialName || '');
      setError('');
    }
  }, [props.isOpen, props.initialName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Collection name cannot be empty.');
      return;
    }
    props.onSubmit(trimmed);
  };

  return (
    <Modal
      isOpen={props.isOpen}
      onClose={props.onClose}
      title={props.title || 'Collection'}
      description={props.description}
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="collection-name-input"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Collection Name
          </label>
          <Input
            id="collection-name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. User Service API"
            error={Boolean(error)}
          />
          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={props.onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {props.submitLabel || 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default CollectionNameModal;
