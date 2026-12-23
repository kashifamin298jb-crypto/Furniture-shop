export default function ImagePicker({multiple = false, disabled, onSelect}) {
  return (
    <label className="inline-flex items-center gap-3 rounded-xl border border-dashed border-accent bg-cream px-4 py-3 text-primary cursor-pointer hover:bg-accent/15 focus-within:ring-2 focus-within:ring-primary has-disabled:opacity-50">
      <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp"
        multiple={multiple} disabled={disabled} onChange={event => {
          const files = Array.from(event.target.files);
          event.target.value = "";
          if (files.length) onSelect(files);
        }}/>
      <svg className="size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8M3 17l5-5 4 4 3-3 6 6M19 2v6m-3-3h6"/>
        <circle cx="8" cy="8" r="1"/>
      </svg>
      <span className="grid text-sm font-semibold">
        {multiple ? "Choose product images" : "Upload hero image"}
        <span className="text-xs font-normal text-stone-600">JPG, PNG or WebP · {multiple ? "Select one or more" : "Uploads immediately"}</span>
      </span>
    </label>
  );
}
