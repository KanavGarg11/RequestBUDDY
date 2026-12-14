import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// popup to name a request and pick which collection folder to save it in
function SaveRequestModal(props) {
  const [requestName, setRequestName] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [error, setError] = useState('');

  // reset form fields each time the modal opens
  useEffect(() => {
    if (props.isOpen) {
      setRequestName(props.initialName || 'Untitled Request');
      if (props.initialCollectionId) {
        setSelectedCollectionId(props.initialCollectionId);
      } else if (props.collections.length > 0) {
        setSelectedCollectionId(props.collections[0].id);
      } else {
        setSelectedCollectionId('__new__');
      }
      setNewCollectionName('');
      setError('');
    }
  }, [props.isOpen, props.initialName, props.initialCollectionId, props.collections]);

  // validate inputs and send chosen name + folder back to App
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = requestName.trim();
    if (!trimmedName) {
      setError('Please enter a request name.');
      return;
    }

    if (selectedCollectionId === '__new__') {
      const trimmedCol = newCollectionName.trim();
      if (!trimmedCol) {
        setError('Please enter a name for the new collection.');
        return;
      }
      props.onSave({
        name: trimmedName,
        collectionId: null,
        newCollectionName: trimmedCol,
      });
    } else {
      props.onSave({
        name: trimmedName,
        collectionId: selectedCollectionId,
        newCollectionName: '',
      });
    }
  };

  return (
    <Modal
      isOpen={props.isOpen}
      onClose={props.onClose}
      title="Save Request"
      description="Give this request a name and choose a collection folder."
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="save-request-name"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Request Name
          </label>
          <Input
            id="save-request-name"
            value={requestName}
            onChange={(e) => setRequestName(e.target.value)}
            placeholder="e.g. Create User"
            error={Boolean(error && !requestName.trim())}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="save-request-collection"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Collection
          </label>
          <select
            id="save-request-collection"
            value={selectedCollectionId}
            onChange={(e) => setSelectedCollectionId(e.target.value)}
            className="flex h-8 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {props.collections.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
            <option value="__new__">+ Create new collection...</option>
          </select>
        </div>

        {/* show extra input if user wants to create a folder on the fly */}
        {selectedCollectionId === '__new__' && (
          <div className="space-y-1.5">
            <label
              htmlFor="new-collection-inline"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              New Collection Name
            </label>
            <Input
              id="new-collection-inline"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="e.g. My Auth API"
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={props.onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Save Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default SaveRequestModal;
