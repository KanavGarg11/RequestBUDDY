import RequestComposer from '@/components/composer/RequestComposer';
import ResponseViewer from '@/components/response/ResponseViewer';

// main right-hand workspace area stacking RequestComposer above ResponseViewer
function WorkspaceLayout(props) {
  return (
    // min-w-0 stops long JSON/URL lines from stretching the flex container past screen width
    // overflow-y-auto on mobile lets users scroll cleanly when panels stack vertically
    <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950 overflow-y-auto md:overflow-hidden">
      <RequestComposer
        request={props.request}
        isLoading={props.isLoading}
        isSaved={props.isSaved}
        urlError={props.urlError}
        onRequestChange={props.onRequestChange}
        onSendRequest={props.onSendRequest}
        onCancelRequest={props.onCancelRequest}
        onResetRequest={props.onResetRequest}
        onSaveRequest={props.onSaveRequest}
        onSaveAsRequest={props.onSaveAsRequest}
      />

      <ResponseViewer
        response={props.response}
        isLoading={props.isLoading}
      />
    </main>
  );
}

export default WorkspaceLayout;
