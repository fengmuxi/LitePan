var e={MEDIA_PLAY_REQUEST:`mediaplayrequest`,MEDIA_PAUSE_REQUEST:`mediapauserequest`,MEDIA_MUTE_REQUEST:`mediamuterequest`,MEDIA_UNMUTE_REQUEST:`mediaunmuterequest`,MEDIA_LOOP_REQUEST:`medialooprequest`,MEDIA_VOLUME_REQUEST:`mediavolumerequest`,MEDIA_SEEK_REQUEST:`mediaseekrequest`,MEDIA_AIRPLAY_REQUEST:`mediaairplayrequest`,MEDIA_ENTER_FULLSCREEN_REQUEST:`mediaenterfullscreenrequest`,MEDIA_EXIT_FULLSCREEN_REQUEST:`mediaexitfullscreenrequest`,MEDIA_PREVIEW_REQUEST:`mediapreviewrequest`,MEDIA_ENTER_PIP_REQUEST:`mediaenterpiprequest`,MEDIA_EXIT_PIP_REQUEST:`mediaexitpiprequest`,MEDIA_ENTER_CAST_REQUEST:`mediaentercastrequest`,MEDIA_EXIT_CAST_REQUEST:`mediaexitcastrequest`,MEDIA_SHOW_TEXT_TRACKS_REQUEST:`mediashowtexttracksrequest`,MEDIA_HIDE_TEXT_TRACKS_REQUEST:`mediahidetexttracksrequest`,MEDIA_SHOW_SUBTITLES_REQUEST:`mediashowsubtitlesrequest`,MEDIA_DISABLE_SUBTITLES_REQUEST:`mediadisablesubtitlesrequest`,MEDIA_TOGGLE_SUBTITLES_REQUEST:`mediatogglesubtitlesrequest`,MEDIA_PLAYBACK_RATE_REQUEST:`mediaplaybackraterequest`,MEDIA_RENDITION_REQUEST:`mediarenditionrequest`,MEDIA_AUDIO_TRACK_REQUEST:`mediaaudiotrackrequest`,MEDIA_SEEK_TO_LIVE_REQUEST:`mediaseektoliverequest`,REGISTER_MEDIA_STATE_RECEIVER:`registermediastatereceiver`,UNREGISTER_MEDIA_STATE_RECEIVER:`unregistermediastatereceiver`},t={MEDIA_CHROME_ATTRIBUTES:`mediachromeattributes`,MEDIA_CONTROLLER:`mediacontroller`},n={MEDIA_AIRPLAY_UNAVAILABLE:`mediaAirplayUnavailable`,MEDIA_AUDIO_TRACK_ENABLED:`mediaAudioTrackEnabled`,MEDIA_AUDIO_TRACK_LIST:`mediaAudioTrackList`,MEDIA_AUDIO_TRACK_UNAVAILABLE:`mediaAudioTrackUnavailable`,MEDIA_BUFFERED:`mediaBuffered`,MEDIA_CAST_UNAVAILABLE:`mediaCastUnavailable`,MEDIA_CHAPTERS_CUES:`mediaChaptersCues`,MEDIA_CURRENT_TIME:`mediaCurrentTime`,MEDIA_DURATION:`mediaDuration`,MEDIA_ENDED:`mediaEnded`,MEDIA_ERROR:`mediaError`,MEDIA_ERROR_CODE:`mediaErrorCode`,MEDIA_ERROR_MESSAGE:`mediaErrorMessage`,MEDIA_FULLSCREEN_UNAVAILABLE:`mediaFullscreenUnavailable`,MEDIA_HAS_PLAYED:`mediaHasPlayed`,MEDIA_HAS_SEEKED:`mediaHasSeeked`,MEDIA_HEIGHT:`mediaHeight`,MEDIA_IS_AIRPLAYING:`mediaIsAirplaying`,MEDIA_IS_CASTING:`mediaIsCasting`,MEDIA_IS_FULLSCREEN:`mediaIsFullscreen`,MEDIA_IS_PIP:`mediaIsPip`,MEDIA_LOADING:`mediaLoading`,MEDIA_MUTED:`mediaMuted`,MEDIA_LOOP:`mediaLoop`,MEDIA_PAUSED:`mediaPaused`,MEDIA_PIP_UNAVAILABLE:`mediaPipUnavailable`,MEDIA_PLAYBACK_RATE:`mediaPlaybackRate`,MEDIA_PREVIEW_CHAPTER:`mediaPreviewChapter`,MEDIA_PREVIEW_COORDS:`mediaPreviewCoords`,MEDIA_PREVIEW_IMAGE:`mediaPreviewImage`,MEDIA_PREVIEW_TIME:`mediaPreviewTime`,MEDIA_RENDITION_LIST:`mediaRenditionList`,MEDIA_RENDITION_SELECTED:`mediaRenditionSelected`,MEDIA_RENDITION_UNAVAILABLE:`mediaRenditionUnavailable`,MEDIA_SEEKABLE:`mediaSeekable`,MEDIA_STREAM_TYPE:`mediaStreamType`,MEDIA_SUBTITLES_LIST:`mediaSubtitlesList`,MEDIA_SUBTITLES_SHOWING:`mediaSubtitlesShowing`,MEDIA_TARGET_LIVE_WINDOW:`mediaTargetLiveWindow`,MEDIA_TIME_IS_LIVE:`mediaTimeIsLive`,MEDIA_VOLUME:`mediaVolume`,MEDIA_VOLUME_LEVEL:`mediaVolumeLevel`,MEDIA_VOLUME_UNAVAILABLE:`mediaVolumeUnavailable`,MEDIA_LANG:`mediaLang`,MEDIA_WIDTH:`mediaWidth`},r=Object.entries(n),i=r.reduce((e,[t,n])=>(e[t]=n.toLowerCase(),e),{}),a=r.reduce((e,[t,n])=>(e[t]=n.toLowerCase(),e),{USER_INACTIVE_CHANGE:`userinactivechange`,BREAKPOINTS_CHANGE:`breakpointchange`,BREAKPOINTS_COMPUTED:`breakpointscomputed`});Object.entries(a).reduce((e,[t,n])=>{let r=i[t];return r&&(e[n]=r),e},{userinactivechange:`userinactive`});var o=Object.entries(i).reduce((e,[t,n])=>{let r=a[t];return r&&(e[n]=r),e},{userinactive:`userinactivechange`}),s={SUBTITLES:`subtitles`,CAPTIONS:`captions`,DESCRIPTIONS:`descriptions`,CHAPTERS:`chapters`,METADATA:`metadata`},c={DISABLED:`disabled`,HIDDEN:`hidden`,SHOWING:`showing`},l={MOUSE:`mouse`,PEN:`pen`,TOUCH:`touch`},u={UNAVAILABLE:`unavailable`,UNSUPPORTED:`unsupported`},d={LIVE:`live`,ON_DEMAND:`on-demand`,UNKNOWN:`unknown`},f={INLINE:`inline`,FULLSCREEN:`fullscreen`,PICTURE_IN_PICTURE:`picture-in-picture`};function p(e){return e?.map(m).join(` `)}function m(e){if(e){let{id:t,width:n,height:r}=e;return[t,n,r].filter(e=>e!=null).join(`:`)}}function h(e){return e?.map(ee).join(` `)}function ee(e){if(e){let{id:t,kind:n,language:r,label:i}=e;return[t,n,r,i].filter(e=>e!=null).join(`:`)}}function g(e){return typeof e==`number`&&!Number.isNaN(e)&&Number.isFinite(e)}var te=e=>new Promise(t=>setTimeout(t,e)),ne={"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`};function re(e){return String(e).replace(/[&<>"']/g,e=>ne[e])}var ie={en:{"Start airplay":`Start airplay`,"Stop airplay":`Stop airplay`,Audio:`Audio`,Captions:`Captions`,"Enable captions":`Enable captions`,"Disable captions":`Disable captions`,"Start casting":`Start casting`,"Stop casting":`Stop casting`,"Enter fullscreen mode":`Enter fullscreen mode`,"Exit fullscreen mode":`Exit fullscreen mode`,Mute:`Mute`,Unmute:`Unmute`,Loop:`Loop`,"Enter picture in picture mode":`Enter picture in picture mode`,"Exit picture in picture mode":`Exit picture in picture mode`,Play:`Play`,Pause:`Pause`,"Playback rate":`Playback rate`,"Playback rate {playbackRate}":`Playback rate {playbackRate}`,Quality:`Quality`,"Seek backward":`Seek backward`,"Seek forward":`Seek forward`,Settings:`Settings`,Auto:`Auto`,"audio player":`audio player`,"video player":`video player`,volume:`volume`,seek:`seek`,"closed captions":`closed captions`,"current playback rate":`current playback rate`,"playback time":`playback time`,"media loading":`media loading`,settings:`settings`,"audio tracks":`audio tracks`,quality:`quality`,play:`play`,pause:`pause`,mute:`mute`,unmute:`unmute`,"chapter: {chapterName}":`chapter: {chapterName}`,live:`live`,Off:`Off`,"start airplay":`start airplay`,"stop airplay":`stop airplay`,"start casting":`start casting`,"stop casting":`stop casting`,"enter fullscreen mode":`enter fullscreen mode`,"exit fullscreen mode":`exit fullscreen mode`,"enter picture in picture mode":`enter picture in picture mode`,"exit picture in picture mode":`exit picture in picture mode`,"seek to live":`seek to live`,"playing live":`playing live`,"seek back {seekOffset} seconds":`seek back {seekOffset} seconds`,"seek forward {seekOffset} seconds":`seek forward {seekOffset} seconds`,"Network Error":`Network Error`,"Decode Error":`Decode Error`,"Source Not Supported":`Source Not Supported`,"Encryption Error":`Encryption Error`,"A network error caused the media download to fail.":`A network error caused the media download to fail.`,"A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.":`A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.`,"An unsupported error occurred. The server or network failed, or your browser does not support this format.":`An unsupported error occurred. The server or network failed, or your browser does not support this format.`,"The media is encrypted and there are no keys to decrypt it.":`The media is encrypted and there are no keys to decrypt it.`,hour:`hour`,hours:`hours`,minute:`minute`,minutes:`minutes`,second:`second`,seconds:`seconds`,"{time} remaining":`{time} remaining`,"{currentTime} of {totalTime}":`{currentTime} of {totalTime}`,"video not loaded, unknown time.":`video not loaded, unknown time.`}},ae=globalThis.navigator?.language||`en`,oe=e=>{ae=e},se=(e,t)=>{ie[e]=t},ce=e=>{let[t]=ae.split(`-`);return ie[ae]?.[e]||ie[t]?.[e]||ie.en?.[e]||e},le=()=>{let[e]=ae.split(`-`);return ie[ae]?ae:ie[e]?e:`en`},_=(e,t={})=>ce(e).replace(/\{(\w+)\}/g,(e,n)=>n in t?String(t[n]):`{${n}}`),ue=[{singular:`hour`,plural:`hours`},{singular:`minute`,plural:`minutes`},{singular:`second`,plural:`seconds`}],de=(e,t)=>`${e} ${_(e===1?ue[t].singular:ue[t].plural)}`,fe=e=>{if(!g(e))return``;let t=Math.abs(e),n=t!==e,r=[Math.floor(t/3600),Math.floor(t/60%60),Math.floor(t%60)].map((e,t)=>e&&de(e,t)).filter(e=>e).join(`, `)||de(0,2);return n?_(`{time} remaining`,{time:r}):r};function pe(e,t){let n=!1;e<0&&(n=!0,e=0-e),e=e<0?0:e;let r=Math.floor(e%60),i=Math.floor(e/60%60),a=Math.floor(e/3600),o=Math.floor(t/60%60),s=Math.floor(t/3600);return(isNaN(e)||e===1/0)&&(a=i=r=`0`),a=a>0||s>0?a+`:`:``,i=((a||o>=10)&&i<10?`0`+i:i)+`:`,r=r<10?`0`+r:r,(n?`-`:``)+a+i+r}Object.freeze({length:0,start(e){let t=e>>>0;if(t>=this.length)throw new DOMException(`Failed to execute 'start' on 'TimeRanges': The index provided (${t}) is greater than or equal to the maximum bound (${this.length}).`);return 0},end(e){let t=e>>>0;if(t>=this.length)throw new DOMException(`Failed to execute 'end' on 'TimeRanges': The index provided (${t}) is greater than or equal to the maximum bound (${this.length}).`);return 0}});var me=class{addEventListener(){}removeEventListener(){}dispatchEvent(){return!0}},he=class extends me{},ge=class extends he{constructor(){super(...arguments),this.role=null}},_e=class{observe(){}unobserve(){}disconnect(){}},ve={createElement:function(){return new ye.HTMLElement},createElementNS:function(){return new ye.HTMLElement},addEventListener(){},removeEventListener(){},dispatchEvent(e){return!1}},ye={ResizeObserver:_e,document:ve,Node:he,Element:ge,HTMLElement:class extends ge{constructor(){super(...arguments),this.innerHTML=``}get content(){return new ye.DocumentFragment}},DocumentFragment:class extends me{},customElements:{get:function(){},define:function(){},whenDefined:function(){}},localStorage:{getItem(e){return null},setItem(e,t){},removeItem(e){}},CustomEvent:function(){},getComputedStyle:function(){},navigator:{languages:[],get userAgent(){return``}},matchMedia(e){return{matches:!1,media:e}},DOMParser:class{parseFromString(e,t){return{body:{textContent:e}}}}},be=`global`in globalThis&&(globalThis==null?void 0:globalThis.global)===globalThis||typeof window>`u`||window.customElements===void 0,xe=Object.keys(ye).every(e=>e in globalThis),v=be&&!xe?ye:globalThis,y=be&&!xe?ve:globalThis.document,Se=new WeakMap,Ce=e=>{let t=Se.get(e);return t||Se.set(e,t=new Set),t},we=new v.ResizeObserver(e=>{for(let t of e)for(let e of Ce(t.target))e(t)});function Te(e,t){Ce(e).add(t),we.observe(e)}function Ee(e,t){let n=Ce(e);n.delete(t),n.size||we.unobserve(e)}function De(e){let t={};for(let n of e)t[n.name]=n.value;return t}function Oe(e){return ke(e)??Pe(e,`media-controller`)}function ke(e){let{MEDIA_CONTROLLER:n}=t,r=e.getAttribute(n);if(r)return Ie(e)?.getElementById(r)}var Ae=(e,t,n=`.value`)=>{let r=e.querySelector(n);r&&(r.textContent=t)},je=(e,t)=>{let n=`slot[name="${t}"]`,r=e.shadowRoot.querySelector(n);return r?r.children:[]},Me=(e,t)=>je(e,t)[0],Ne=(e,t)=>!e||!t?!1:e?.contains(t)?!0:Ne(e,t.getRootNode().host),Pe=(e,t)=>e?e.closest(t)||Pe(e.getRootNode().host,t):null;function Fe(e=document){let t=e?.activeElement;return t?Fe(t.shadowRoot)??t:null}function Ie(e){let t=(e?.getRootNode)?.call(e);return t instanceof ShadowRoot||t instanceof Document?t:null}function Le(e,{depth:t=3,checkOpacity:n=!0,checkVisibilityCSS:r=!0}={}){if(e.checkVisibility)return e.checkVisibility({checkOpacity:n,checkVisibilityCSS:r});let i=e;for(;i&&t>0;){let e=getComputedStyle(i);if(n&&e.opacity===`0`||r&&e.visibility===`hidden`||e.display===`none`)return!1;i=i.parentElement,t--}return!0}function Re(e,t,n,r){let i=r.x-n.x,a=r.y-n.y,o=i*i+a*a;if(o===0)return 0;let s=((e-n.x)*i+(t-n.y)*a)/o;return Math.max(0,Math.min(1,s))}function b(e,t){return ze(e,e=>e===t)||Be(e,t)}function ze(e,t){let n;for(n of e.querySelectorAll(`style:not([media])`)??[]){let e;try{e=n.sheet?.cssRules}catch{continue}for(let n of e??[])if(t(n.selectorText))return n}}function Be(e,t){let n=e.querySelectorAll(`style:not([media])`)??[],r=n?.[n.length-1];if(!r?.sheet)return console.warn(`Media Chrome: No style sheet found on style tag of`,e),{style:{setProperty:()=>{},removeProperty:()=>``,getPropertyValue:()=>``}};let i=r?.sheet.insertRule(`${t}{}`,r.sheet.cssRules.length);return r.sheet.cssRules?.[i]}function x(e,t,n=NaN){let r=e.getAttribute(t);return r==null?n:+r}function S(e,t,n){let r=+n;n==null||Number.isNaN(r)?e.hasAttribute(t)&&e.removeAttribute(t):x(e,t,void 0)!==r&&e.setAttribute(t,`${r}`)}function C(e,t){return e.hasAttribute(t)}function w(e,t,n){n==null?e.hasAttribute(t)&&e.removeAttribute(t):C(e,t)!=n&&e.toggleAttribute(t,n)}function T(e,t,n=null){return e.getAttribute(t)??n}function E(e,t,n){if(n==null){e.hasAttribute(t)&&e.removeAttribute(t);return}let r=`${n}`;T(e,t,void 0)!==r&&e.setAttribute(t,r)}var Ve=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},D=(e,t,n)=>(Ve(e,t,`read from private field`),n?n.call(e):t.get(e)),He=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ue=(e,t,n,r)=>(Ve(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),O,We=class extends v.HTMLElement{constructor(){if(super(),He(this,O,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[t.MEDIA_CONTROLLER,i.MEDIA_PAUSED]}attributeChangedCallback(e,n,r){var i,a,o,s;e===t.MEDIA_CONTROLLER&&(n&&((a=(i=D(this,O))?.unassociateElement)==null||a.call(i,this),Ue(this,O,null)),r&&this.isConnected&&(Ue(this,O,this.getRootNode()?.getElementById(r)),(s=(o=D(this,O))?.associateElement)==null||s.call(o,this)))}connectedCallback(){var e,n;this.tabIndex=-1,this.setAttribute(`aria-hidden`,`true`),Ue(this,O,Ge(this)),this.getAttribute(t.MEDIA_CONTROLLER)&&((n=(e=D(this,O))?.associateElement)==null||n.call(e,this)),D(this,O)&&(D(this,O).addEventListener(`pointerdown`,this),D(this,O).addEventListener(`click`,this),D(this,O).hasAttribute(`tabindex`)||(D(this,O).tabIndex=0))}disconnectedCallback(){var e,n,r,i;this.getAttribute(t.MEDIA_CONTROLLER)&&((n=(e=D(this,O))?.unassociateElement)==null||n.call(e,this)),(r=D(this,O))==null||r.removeEventListener(`pointerdown`,this),(i=D(this,O))==null||i.removeEventListener(`click`,this),Ue(this,O,null)}handleEvent(e){let t=e.composedPath()?.[0];if([`video`,`media-controller`].includes(t?.localName)){if(e.type===`pointerdown`)this._pointerType=e.pointerType;else if(e.type===`click`){let{clientX:t,clientY:n}=e,{left:r,top:i,width:a,height:o}=this.getBoundingClientRect(),s=t-r,c=n-i;if(s<0||c<0||s>a||c>o||a===0&&o===0)return;let u=this._pointerType||`mouse`;if(this._pointerType=void 0,u===l.TOUCH){this.handleTap(e);return}if(u===l.MOUSE||u===l.PEN){this.handleMouseClick(e);return}}}}get mediaPaused(){return C(this,i.MEDIA_PAUSED)}set mediaPaused(e){w(this,i.MEDIA_PAUSED,e)}handleTap(e){}handleMouseClick(t){let n=this.mediaPaused?e.MEDIA_PLAY_REQUEST:e.MEDIA_PAUSE_REQUEST;this.dispatchEvent(new v.CustomEvent(n,{composed:!0,bubbles:!0}))}};O=new WeakMap,We.shadowRootOptions={mode:`open`},We.getTemplateHTML=function(e){return`
    <style>
      :host {
        display: var(--media-control-display, var(--media-gesture-receiver-display, inline-block));
        box-sizing: border-box;
      }
    </style>
  `};function Ge(e){let n=e.getAttribute(t.MEDIA_CONTROLLER);return n?e.getRootNode()?.getElementById(n):Pe(e,`media-controller`)}v.customElements.get(`media-gesture-receiver`)||v.customElements.define(`media-gesture-receiver`,We);var Ke=We,qe=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},k=(e,t,n)=>(qe(e,t,`read from private field`),n?n.call(e):t.get(e)),A=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},j=(e,t,n,r)=>(qe(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),M=(e,t,n)=>(qe(e,t,`access private method`),n),Je,Ye,Xe,Ze,Qe,$e,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt,N={AUDIO:`audio`,AUTOHIDE:`autohide`,BREAKPOINTS:`breakpoints`,GESTURES_DISABLED:`gesturesdisabled`,KEYBOARD_CONTROL:`keyboardcontrol`,NO_AUTOHIDE:`noautohide`,USER_INACTIVE:`userinactive`,AUTOHIDE_OVER_CONTROLS:`autohideovercontrols`},mt=Object.values(i),ht=`sm:384 md:576 lg:768 xl:960`;function gt(e){_t(e.target,e.contentRect.width)}function _t(e,t){if(!e.isConnected)return;let n=vt(e.getAttribute(N.BREAKPOINTS)??ht),r=yt(n,t),i=!1;if(Object.keys(n).forEach(t=>{r.includes(t)?e.hasAttribute(`breakpoint${t}`)||(e.setAttribute(`breakpoint${t}`,``),i=!0):e.hasAttribute(`breakpoint${t}`)&&(e.removeAttribute(`breakpoint${t}`),i=!0)}),i){let t=new CustomEvent(a.BREAKPOINTS_CHANGE,{detail:r});e.dispatchEvent(t)}e.breakpointsComputed||(e.breakpointsComputed=!0,e.dispatchEvent(new CustomEvent(a.BREAKPOINTS_COMPUTED,{bubbles:!0,composed:!0})))}function vt(e){let t=e.split(/\s+/);return Object.fromEntries(t.map(e=>e.split(`:`)))}function yt(e,t){return Object.keys(e).filter(n=>t>=parseInt(e[n]))}var bt=class extends v.HTMLElement{constructor(){if(super(),A(this,nt),A(this,it),A(this,ot),A(this,ct),A(this,ut),A(this,Je,void 0),A(this,Ye,0),A(this,Xe,null),A(this,Ze,null),A(this,Qe,void 0),this.breakpointsComputed=!1,A(this,$e,e=>{let t=this.media;for(let n of e){if(n.type!==`childList`)continue;let e=n.removedNodes;for(let r of e){if(r.slot!=`media`||n.target!=this)continue;let e=n.previousSibling&&n.previousSibling.previousElementSibling;if(!e||!t)this.mediaUnsetCallback(r);else{let t=e.slot!==`media`;for(;(e=e.previousSibling)!==null;)e.slot==`media`&&(t=!1);t&&this.mediaUnsetCallback(r)}}if(t)for(let e of n.addedNodes)e===t&&this.handleMediaUpdated(t)}}),A(this,et,!1),A(this,tt,e=>{k(this,et)||(setTimeout(()=>{gt(e),j(this,et,!1)},0),j(this,et,!0))}),A(this,ft,void 0),A(this,pt,()=>{k(this,ft).assignedElements({flatten:!0}).length?this.handleMediaUpdated(this.media):k(this,Xe)&&this.mediaUnsetCallback(k(this,Xe))}),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes),t=this.constructor.getTemplateHTML(e);this.shadowRoot.setHTMLUnsafe?this.shadowRoot.setHTMLUnsafe(t):this.shadowRoot.innerHTML=t}j(this,Je,new MutationObserver(k(this,$e)))}static get observedAttributes(){return[N.AUTOHIDE,N.GESTURES_DISABLED].concat(mt).filter(e=>![i.MEDIA_RENDITION_LIST,i.MEDIA_AUDIO_TRACK_LIST,i.MEDIA_CHAPTERS_CUES,i.MEDIA_WIDTH,i.MEDIA_HEIGHT,i.MEDIA_ERROR,i.MEDIA_ERROR_MESSAGE].includes(e))}attributeChangedCallback(e,t,n){e.toLowerCase()==N.AUTOHIDE&&(this.autohide=n)}get media(){let e=this.querySelector(`:scope > [slot=media]`);return e?.nodeName==`SLOT`&&(e=e.assignedElements({flatten:!0})[0]),e}async handleMediaUpdated(e){e&&(j(this,Xe,e),e.localName.includes(`-`)&&await v.customElements.whenDefined(e.localName),this.mediaSetCallback(e))}connectedCallback(){var e;k(this,Je).observe(this,{childList:!0,subtree:!0}),Te(this,k(this,tt));let t=this.getAttribute(N.AUDIO)==null?_(`video player`):_(`audio player`);this.setAttribute(`role`,`region`),this.setAttribute(`aria-label`,t),this.handleMediaUpdated(this.media),this.setAttribute(N.USER_INACTIVE,``),_t(this,this.getBoundingClientRect().width);let n=this.querySelector(`:scope > slot[slot=media]`);n&&(j(this,ft,n),k(this,ft).addEventListener(`slotchange`,k(this,pt))),this.addEventListener(`pointerdown`,this),this.addEventListener(`pointermove`,this),this.addEventListener(`pointerup`,this),this.addEventListener(`mouseleave`,this),this.addEventListener(`keyup`,this),(e=v.window)==null||e.addEventListener(`mouseup`,this)}disconnectedCallback(){var e;Ee(this,k(this,tt)),clearTimeout(k(this,Ze)),k(this,Je).disconnect(),this.media&&this.mediaUnsetCallback(this.media),(e=v.window)==null||e.removeEventListener(`mouseup`,this),this.removeEventListener(`pointerdown`,this),this.removeEventListener(`pointermove`,this),this.removeEventListener(`pointerup`,this),this.removeEventListener(`mouseleave`,this),this.removeEventListener(`keyup`,this),k(this,ft)&&(k(this,ft).removeEventListener(`slotchange`,k(this,pt)),j(this,ft,null)),j(this,et,!1)}mediaSetCallback(e){}mediaUnsetCallback(e){j(this,Xe,null)}handleEvent(e){switch(e.type){case`pointerdown`:j(this,Ye,e.timeStamp);break;case`pointermove`:M(this,nt,rt).call(this,e);break;case`pointerup`:M(this,it,at).call(this,e);break;case`mouseleave`:M(this,ot,st).call(this);break;case`mouseup`:this.removeAttribute(N.KEYBOARD_CONTROL);break;case`keyup`:M(this,ut,dt).call(this),this.setAttribute(N.KEYBOARD_CONTROL,``)}}set autohide(e){let t=Number(e);j(this,Qe,isNaN(t)?0:t)}get autohide(){return(k(this,Qe)===void 0?2:k(this,Qe)).toString()}get breakpoints(){return T(this,N.BREAKPOINTS)}set breakpoints(e){E(this,N.BREAKPOINTS,e)}get audio(){return C(this,N.AUDIO)}set audio(e){w(this,N.AUDIO,e)}get gesturesDisabled(){return C(this,N.GESTURES_DISABLED)}set gesturesDisabled(e){w(this,N.GESTURES_DISABLED,e)}get keyboardControl(){return C(this,N.KEYBOARD_CONTROL)}set keyboardControl(e){w(this,N.KEYBOARD_CONTROL,e)}get noAutohide(){return C(this,N.NO_AUTOHIDE)}set noAutohide(e){w(this,N.NO_AUTOHIDE,e)}get autohideOverControls(){return C(this,N.AUTOHIDE_OVER_CONTROLS)}set autohideOverControls(e){w(this,N.AUTOHIDE_OVER_CONTROLS,e)}get userInteractive(){return C(this,N.USER_INACTIVE)}set userInteractive(e){w(this,N.USER_INACTIVE,e)}};Je=new WeakMap,Ye=new WeakMap,Xe=new WeakMap,Ze=new WeakMap,Qe=new WeakMap,$e=new WeakMap,et=new WeakMap,tt=new WeakMap,nt=new WeakSet,rt=function(e){if(e.pointerType!==`mouse`&&e.timeStamp-k(this,Ye)<250)return;M(this,ct,lt).call(this),clearTimeout(k(this,Ze));let t=this.hasAttribute(N.AUTOHIDE_OVER_CONTROLS);([this,this.media].includes(e.target)||t)&&M(this,ut,dt).call(this)},it=new WeakSet,at=function(e){if(e.pointerType===`touch`){let t=!this.hasAttribute(N.USER_INACTIVE);[this,this.media].includes(e.target)&&t?M(this,ot,st).call(this):M(this,ut,dt).call(this)}else e.composedPath().some(e=>[`media-play-button`,`media-fullscreen-button`].includes(e?.localName))&&M(this,ut,dt).call(this)},ot=new WeakSet,st=function(){if(k(this,Qe)<0||this.hasAttribute(N.USER_INACTIVE))return;this.setAttribute(N.USER_INACTIVE,``);let e=new v.CustomEvent(a.USER_INACTIVE_CHANGE,{composed:!0,bubbles:!0,detail:!0});this.dispatchEvent(e)},ct=new WeakSet,lt=function(){if(!this.hasAttribute(N.USER_INACTIVE))return;this.removeAttribute(N.USER_INACTIVE);let e=new v.CustomEvent(a.USER_INACTIVE_CHANGE,{composed:!0,bubbles:!0,detail:!1});this.dispatchEvent(e)},ut=new WeakSet,dt=function(){M(this,ct,lt).call(this),clearTimeout(k(this,Ze));let e=parseInt(this.autohide);e<0||j(this,Ze,setTimeout(()=>{M(this,ot,st).call(this)},e*1e3))},ft=new WeakMap,pt=new WeakMap,bt.shadowRootOptions={mode:`open`},bt.getTemplateHTML=function(e){return`
    <style>
      
      :host([${i.MEDIA_IS_FULLSCREEN}]) ::slotted([slot=media]) {
        outline: none;
      }

      :host {
        box-sizing: border-box;
        position: relative;
        display: inline-block;
        line-height: 0;
        background-color: var(--media-background-color, #000);
        overflow: hidden;
      }

      :host(:not([${N.AUDIO}])) [part~=layer]:not([part~=media-layer]) {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        right: 0;
        display: flex;
        flex-flow: column nowrap;
        align-items: start;
        pointer-events: none;
        background: none;
      }

      slot[name=media] {
        display: var(--media-slot-display, contents);
      }

      
      :host([${N.AUDIO}]) slot[name=media] {
        display: var(--media-slot-display, none);
      }

      
      :host([${N.AUDIO}]) [part~=layer][part~=gesture-layer] {
        height: 0;
        display: block;
      }

      
      :host(:not([${N.AUDIO}])[${N.GESTURES_DISABLED}]) ::slotted([slot=gestures-chrome]),
          :host(:not([${N.AUDIO}])[${N.GESTURES_DISABLED}]) media-gesture-receiver[slot=gestures-chrome] {
        display: none;
      }

      
      ::slotted(:not([slot=media]):not([slot=poster]):not(media-loading-indicator):not([role=dialog]):not([hidden])) {
        pointer-events: auto;
      }

      :host(:not([${N.AUDIO}])) *[part~=layer][part~=centered-layer] {
        align-items: center;
        justify-content: center;
      }

      :host(:not([${N.AUDIO}])) ::slotted(media-gesture-receiver[slot=gestures-chrome]),
      :host(:not([${N.AUDIO}])) media-gesture-receiver[slot=gestures-chrome] {
        align-self: stretch;
        flex-grow: 1;
      }

      slot[name=middle-chrome] {
        display: inline;
        flex-grow: 1;
        pointer-events: none;
        background: none;
      }

      
      ::slotted([slot=media]),
      ::slotted([slot=poster]) {
        width: 100%;
        height: 100%;
      }

      
      :host(:not([${N.AUDIO}])) .spacer {
        flex-grow: 1;
      }

      
      :host(:-webkit-full-screen) {
        
        width: 100% !important;
        height: 100% !important;
      }

      
      ::slotted(:not([slot=media]):not([slot=poster]):not([${N.NO_AUTOHIDE}]):not([hidden]):not([role=dialog])) {
        opacity: 1;
        transition: var(--media-control-transition-in, opacity 0.25s);
      }

      
      :host([${N.USER_INACTIVE}]:not([${i.MEDIA_PAUSED}]):not([${i.MEDIA_IS_AIRPLAYING}]):not([${i.MEDIA_IS_CASTING}]):not([${N.AUDIO}])) ::slotted(:not([slot=media]):not([slot=poster]):not([${N.NO_AUTOHIDE}]):not([role=dialog])) {
        opacity: 0;
        transition: var(--media-control-transition-out, opacity 1s);
      }

      :host([${N.USER_INACTIVE}]:not([${N.NO_AUTOHIDE}]):not([${i.MEDIA_PAUSED}]):not([${i.MEDIA_IS_CASTING}]):not([${N.AUDIO}])) ::slotted([slot=media]) {
        cursor: none;
      }

      :host([${N.USER_INACTIVE}][${N.AUTOHIDE_OVER_CONTROLS}]:not([${N.NO_AUTOHIDE}]):not([${i.MEDIA_PAUSED}]):not([${i.MEDIA_IS_CASTING}]):not([${N.AUDIO}])) * {
        --media-cursor: none;
        cursor: none;
      }


      ::slotted(media-control-bar)  {
        align-self: stretch;
      }

      
      
      :host(:not([${N.AUDIO}])[${i.MEDIA_HAS_PLAYED}]) slot[name=poster],
      :host(:not([${N.AUDIO}])[${i.MEDIA_STREAM_TYPE}="${d.ON_DEMAND}"][${i.MEDIA_HAS_SEEKED}]) slot[name=poster] {
        display: none;
      }

      ::slotted([role=dialog]) {
        width: 100%;
        height: 100%;
        align-self: center;
      }

      ::slotted([role=menu]) {
        align-self: end;
      }
    </style>

    <slot name="media" part="layer media-layer"></slot>
    <slot name="poster" part="layer poster-layer"></slot>
    <slot name="gestures-chrome" part="layer gesture-layer">
      <media-gesture-receiver slot="gestures-chrome">
        <template shadowrootmode="${Ke.shadowRootOptions.mode}">
          ${Ke.getTemplateHTML({})}
        </template>
      </media-gesture-receiver>
    </slot>
    <span part="layer vertical-layer">
      <slot name="top-chrome" part="top chrome"></slot>
      <slot name="middle-chrome" part="middle chrome"></slot>
      <slot name="centered-chrome" part="layer centered-layer center centered chrome"></slot>
      
      <slot part="bottom chrome"></slot>
    </span>
    <slot name="dialog" part="layer dialog-layer"></slot>
  `},v.customElements.get(`media-container`)||v.customElements.define(`media-container`,bt);var xt=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},St=(e,t,n)=>(xt(e,t,`read from private field`),n?n.call(e):t.get(e)),Ct=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},wt=(e,t,n,r)=>(xt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Tt=(e,t,n)=>(xt(e,t,`access private method`),n),Et,Dt,Ot,kt,At,jt,Mt,Nt,Pt,Ft,It,Lt,Rt,zt,Bt,Vt={OPEN:`open`,ANCHOR:`anchor`},Ht=class extends v.HTMLElement{constructor(){super(),Ct(this,kt),Ct(this,jt),Ct(this,Nt),Ct(this,Ft),Ct(this,Lt),Ct(this,zt),Ct(this,Et,!1),Ct(this,Dt,null),Ct(this,Ot,null)}static get observedAttributes(){return[Vt.OPEN,Vt.ANCHOR]}get open(){return C(this,Vt.OPEN)}set open(e){w(this,Vt.OPEN,e)}handleEvent(e){switch(e.type){case`invoke`:Tt(this,Ft,It).call(this,e);break;case`focusout`:Tt(this,Lt,Rt).call(this,e);break;case`keydown`:Tt(this,zt,Bt).call(this,e)}}connectedCallback(){Tt(this,kt,At).call(this),this.role||=`dialog`,this.addEventListener(`invoke`,this),this.addEventListener(`focusout`,this),this.addEventListener(`keydown`,this)}disconnectedCallback(){this.removeEventListener(`invoke`,this),this.removeEventListener(`focusout`,this),this.removeEventListener(`keydown`,this)}attributeChangedCallback(e,t,n){Tt(this,kt,At).call(this),e===Vt.OPEN&&n!==t&&(this.open?Tt(this,jt,Mt).call(this):Tt(this,Nt,Pt).call(this))}focus(){wt(this,Dt,Fe());let e=!this.dispatchEvent(new Event(`focus`,{composed:!0,cancelable:!0})),t=!this.dispatchEvent(new Event(`focusin`,{composed:!0,bubbles:!0,cancelable:!0}));e||t||this.querySelector(`[autofocus], [tabindex]:not([tabindex="-1"]), [role="menu"]`)?.focus()}get keysUsed(){return[`Escape`,`Tab`]}};Et=new WeakMap,Dt=new WeakMap,Ot=new WeakMap,kt=new WeakSet,At=function(){if(!St(this,Et)&&(wt(this,Et,!0),!this.shadowRoot)){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e),queueMicrotask(()=>{let{style:e}=b(this.shadowRoot,`:host`);e.setProperty(`transition`,`display .15s, visibility .15s, opacity .15s ease-in, transform .15s ease-in`)})}},jt=new WeakSet,Mt=function(){var e;(e=St(this,Ot))==null||e.setAttribute(`aria-expanded`,`true`),this.dispatchEvent(new Event(`open`,{composed:!0,bubbles:!0})),this.addEventListener(`transitionend`,()=>this.focus(),{once:!0})},Nt=new WeakSet,Pt=function(){var e;(e=St(this,Ot))==null||e.setAttribute(`aria-expanded`,`false`),this.dispatchEvent(new Event(`close`,{composed:!0,bubbles:!0}))},Ft=new WeakSet,It=function(e){wt(this,Ot,e.relatedTarget),Ne(this,e.relatedTarget)||(this.open=!this.open)},Lt=new WeakSet,Rt=function(e){var t;Ne(this,e.relatedTarget)||((t=St(this,Dt))==null||t.focus(),St(this,Ot)&&St(this,Ot)!==e.relatedTarget&&this.open&&(this.open=!1))},zt=new WeakSet,Bt=function(e){var t,n,r,i,a;let{key:o,ctrlKey:s,altKey:c,metaKey:l}=e;s||c||l||this.keysUsed.includes(o)&&(e.preventDefault(),e.stopPropagation(),o===`Tab`?(e.shiftKey?(n=(t=this.previousElementSibling)?.focus)==null||n.call(t):(i=(r=this.nextElementSibling)?.focus)==null||i.call(r),this.blur()):o===`Escape`&&((a=St(this,Dt))==null||a.focus(),this.open=!1))},Ht.shadowRootOptions={mode:`open`},Ht.getTemplateHTML=function(e){return`
    <style>
      :host {
        font: var(--media-font,
          var(--media-font-weight, normal)
          var(--media-font-size, 14px) /
          var(--media-text-content-height, var(--media-control-height, 24px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        display: var(--media-dialog-display, inline-flex);
        justify-content: center;
        align-items: center;
        
        transition-behavior: allow-discrete;
        visibility: hidden;
        opacity: 0;
        transform: translateY(2px) scale(.99);
        pointer-events: none;
      }

      :host([open]) {
        transition: display .2s, visibility 0s, opacity .2s ease-out, transform .15s ease-out;
        visibility: visible;
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }

      #content {
        display: flex;
        position: relative;
        box-sizing: border-box;
        width: min(320px, 100%);
        word-wrap: break-word;
        max-height: 100%;
        overflow: auto;
        text-align: center;
        line-height: 1.4;
      }
    </style>
    ${this.getSlotTemplateHTML(e)}
  `},Ht.getSlotTemplateHTML=function(e){return`
    <slot id="content"></slot>
  `},v.customElements.get(`media-chrome-dialog`)||v.customElements.define(`media-chrome-dialog`,Ht);var Ut=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Wt=(e,t,n)=>(Ut(e,t,`read from private field`),n?n.call(e):t.get(e)),Gt=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Kt,qt,Jt={HOTKEYS:`hotkeys`},Yt=[{keys:[{key:` `,label:`Space`},{key:`k`}],description:`Toggle Playback`},{keys:[{key:`m`}],description:`Toggle mute`},{keys:[{key:`f`}],description:`Toggle fullscreen`},{keys:[{key:`c`}],description:`Toggle captions or subtitles, if available`},{keys:[{key:`p`}],description:`Toggle Picture in Picture`},{keys:[{key:`ArrowLeft`,label:`←`},{key:`j`}],description:`Seek back 10s`},{keys:[{key:`ArrowRight`,label:`→`},{key:`l`}],description:`Seek forward 10s`},{keys:[{key:`ArrowUp`,label:`↑`}],description:`Turn volume up`},{keys:[{key:`ArrowDown`,label:`↓`}],description:`Turn volume down`},{keys:[{key:`<`,label:`< (SHIFT+,)`}],description:`Decrease playback rate`},{keys:[{key:`>`,label:`> (SHIFT+.)`}],description:`Increase playback rate`},{keys:[{key:`shift+/`,label:`SHIFT+/`}],description:`Show keyboard shortcuts`}];function Xt(e){return e===` `?`nospace`:`no${e.toLowerCase()}`}function Zt(e){let t=new Set(e?.split(/\s+/));return Yt.map(({keys:e,description:n})=>({keys:e.filter(({key:e})=>!t.has(Xt(e))),description:n})).filter(({keys:e})=>e.length)}function Qt(e){return`
    <h2>Keyboard Shortcuts</h2>
    <table class="shortcuts-table">${Zt(e).map(({keys:e,description:t})=>`
        <tr>
          <td>
            <div class="key-combo">${e.map(({key:e,label:t=e},n)=>n>0?`<span class="key-separator">or</span><span class="key">${t}</span>`:`<span class="key">${t}</span>`).join(``)}</div>
          </td>
          <td class="description">${t}</td>
        </tr>
      `).join(``)}</table>
  `}var $t=class extends Ht{constructor(){super(...arguments),Gt(this,Kt,e=>{if(!this.open)return;let t=this.shadowRoot?.querySelector(`#content`);if(!t)return;let n=e.composedPath(),r=n[0]===this||n.includes(this),i=n.includes(t);r&&!i&&(this.open=!1)}),Gt(this,qt,e=>{if(!this.open)return;let t=e.shiftKey&&(e.key===`/`||e.key===`?`);e.key!==`Escape`&&!t||e.ctrlKey||e.altKey||e.metaKey||(this.open=!1,e.preventDefault(),e.stopPropagation())})}static get observedAttributes(){return[...super.observedAttributes,Jt.HOTKEYS]}get hotkeys(){return T(this,Jt.HOTKEYS)??void 0}set hotkeys(e){E(this,Jt.HOTKEYS,e)}connectedCallback(){super.connectedCallback(),this.open&&(this.addEventListener(`click`,Wt(this,Kt)),document.addEventListener(`keydown`,Wt(this,qt)))}disconnectedCallback(){this.removeEventListener(`click`,Wt(this,Kt)),document.removeEventListener(`keydown`,Wt(this,qt))}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),e===`open`)this.open?(this.addEventListener(`click`,Wt(this,Kt)),document.addEventListener(`keydown`,Wt(this,qt))):(this.removeEventListener(`click`,Wt(this,Kt)),document.removeEventListener(`keydown`,Wt(this,qt)));else if(e===Jt.HOTKEYS&&n!==t){let e=this.shadowRoot?.querySelector(`#content`);e&&(e.innerHTML=Qt(n))}}};Kt=new WeakMap,qt=new WeakMap,$t.getSlotTemplateHTML=function(e){return`
    <style>
      :host {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 9999;
        background: rgb(20 20 30 / .8);
        backdrop-filter: blur(10px);
      }

      #content {
        display: block;
        width: clamp(400px, 40vw, 700px);
        max-width: 90vw;
        text-align: left;
      }

      h2 {
        margin: 0 0 1.5rem 0;
        font-size: 1.5rem;
        font-weight: 500;
        text-align: center;
      }

      .shortcuts-table {
        width: 100%;
        border-collapse: collapse;
      }

      .shortcuts-table tr {
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .shortcuts-table tr:last-child {
        border-bottom: none;
      }

      .shortcuts-table td {
        padding: 0.75rem 0.5rem;
      }

      .shortcuts-table td:first-child {
        text-align: right;
        padding-right: 1rem;
        width: 40%;
        min-width: 120px;
      }

      .shortcuts-table td:last-child {
        padding-left: 1rem;
      }

      .key {
        display: inline-block;
        background: rgba(255, 255, 255, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        padding: 0.25rem 0.5rem;
        font-family: 'Courier New', monospace;
        font-size: 0.9rem;
        font-weight: 500;
        min-width: 1.5rem;
        text-align: center;
        margin: 0 0.2rem;
      }

      .description {
        color: rgba(255, 255, 255, 0.9);
        font-size: 0.95rem;
      }

      .key-combo {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 0.3rem;
      }

      .key-separator {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.9rem;
      }
    </style>
    <slot id="content">
      ${Qt(e[Jt.HOTKEYS])}
    </slot>
  `},v.customElements.get(`media-keyboard-shortcuts-dialog`)||v.customElements.define(`media-keyboard-shortcuts-dialog`,$t);var en=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},P=(e,t,n)=>(en(e,t,`read from private field`),n?n.call(e):t.get(e)),tn=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},nn=(e,t,n,r)=>(en(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),rn,an,on,sn,cn,ln,un=class{constructor(e,t,{defaultValue:n}={defaultValue:void 0}){tn(this,cn),tn(this,rn,void 0),tn(this,an,void 0),tn(this,on,void 0),tn(this,sn,new Set),nn(this,rn,e),nn(this,an,t),nn(this,on,new Set(n))}[Symbol.iterator](){return P(this,cn,ln).values()}get length(){return P(this,cn,ln).size}get value(){return[...P(this,cn,ln)].join(` `)??``}set value(e){e!==this.value&&(nn(this,sn,new Set),this.add(...e?.split(` `)??[]))}toString(){return this.value}item(e){return[...P(this,cn,ln)][e]}values(){return P(this,cn,ln).values()}forEach(e,t){P(this,cn,ln).forEach(e,t)}add(...e){var t;e.forEach(e=>P(this,sn).add(e)),this.value===``&&!P(this,rn)?.hasAttribute(`${P(this,an)}`)||(t=P(this,rn))==null||t.setAttribute(`${P(this,an)}`,`${this.value}`)}remove(...e){var t;e.forEach(e=>P(this,sn).delete(e)),(t=P(this,rn))==null||t.setAttribute(`${P(this,an)}`,`${this.value}`)}contains(e){return P(this,cn,ln).has(e)}toggle(e,t){return t===void 0?this.contains(e)?(this.remove(e),!1):(this.add(e),!0):t?(this.add(e),!0):(this.remove(e),!1)}replace(e,t){return this.remove(e),this.add(t),e===t}};rn=new WeakMap,an=new WeakMap,on=new WeakMap,sn=new WeakMap,cn=new WeakSet,ln=function(){return P(this,sn).size?P(this,sn):P(this,on)};var dn=(e=``)=>e.split(/\s+/),fn=(e=``)=>{let[t,n,r]=e.split(`:`),i=r===void 0?void 0:decodeURIComponent(r);return{kind:t===`cc`?s.CAPTIONS:s.SUBTITLES,language:n,label:i}},pn=(e=``,t={})=>dn(e).map(e=>{let n=fn(e);return{...t,...n}}),mn=e=>e?Array.isArray(e)?e.map(e=>typeof e==`string`?fn(e):e):typeof e==`string`?pn(e):[e]:[],hn=({kind:e,label:t,language:n}={kind:`subtitles`})=>`${e===`captions`?`cc`:`sb`}:${n}:${encodeURIComponent(t??``)}`,gn=(e=[])=>Array.prototype.map.call(e,hn).join(` `),_n=(e,t)=>n=>n[e]===t,vn=e=>{let t=Object.entries(e).map(([e,t])=>_n(e,t));return e=>t.every(t=>t(e))},yn=(e,t=[],n=[])=>{let r=mn(n).map(vn);Array.from(t).filter(e=>r.some(t=>t(e))).forEach(t=>{t.mode=e})},bn=(e,t=()=>!0)=>{if(!e?.textTracks)return[];let n=typeof t==`function`?t:vn(t);return Array.from(e.textTracks).filter(n)},xn=e=>!!e.mediaSubtitlesShowing?.length||e.hasAttribute(i.MEDIA_SUBTITLES_SHOWING),Sn=e=>{let{media:t,fullscreenElement:n}=e;try{let e=n&&`requestFullscreen`in n?`requestFullscreen`:n&&`webkitRequestFullScreen`in n?`webkitRequestFullScreen`:void 0;if(e){let t=n[e]?.call(n);if(t instanceof Promise)return t.catch(()=>{})}else t?.webkitEnterFullscreen?t.webkitEnterFullscreen():t?.requestFullscreen&&t.requestFullscreen()}catch(e){console.error(e)}},Cn=`exitFullscreen`in y?`exitFullscreen`:`webkitExitFullscreen`in y?`webkitExitFullscreen`:`webkitCancelFullScreen`in y?`webkitCancelFullScreen`:void 0,wn=e=>{let{documentElement:t}=e;if(Cn){let e=(t?.[Cn])?.call(t);if(e instanceof Promise)return e.catch(()=>{})}},Tn=`fullscreenElement`in y?`fullscreenElement`:`webkitFullscreenElement`in y?`webkitFullscreenElement`:void 0,En=e=>{let{documentElement:t,media:n}=e,r=t?.[Tn];return!r&&`webkitDisplayingFullscreen`in n&&`webkitPresentationMode`in n&&n.webkitDisplayingFullscreen&&n.webkitPresentationMode===f.FULLSCREEN?n:r},Dn=e=>{let{media:t,documentElement:n,fullscreenElement:r=t}=e;if(!t||!n)return!1;let i=En(e);if(!i)return!1;if(i===r||i===t)return!0;if(i.localName.includes(`-`)){let e=i.shadowRoot;if(!(Tn in e))return Ne(i,r);for(;e?.[Tn];){if(e[Tn]===r)return!0;e=e[Tn]?.shadowRoot}}return!1},On=`fullscreenEnabled`in y?`fullscreenEnabled`:`webkitFullscreenEnabled`in y?`webkitFullscreenEnabled`:void 0,kn=e=>{let{documentElement:t,media:n}=e;return!!t?.[On]||n&&`webkitSupportsFullscreen`in n},An,jn=()=>{var e;return An||(An=((e=y)?.createElement)?.call(e,`video`),An)},Mn=async(e=jn())=>{if(!e)return!1;let t=e.volume;e.volume=t/2+.1;let n=new AbortController,r=await Promise.race([Nn(e,n.signal),Pn(e,t)]);return n.abort(),r},Nn=(e,t)=>new Promise(n=>{e.addEventListener(`volumechange`,()=>n(!0),{signal:t})}),Pn=async(e,t)=>{for(let n=0;n<10;n++){if(e.volume===t)return!1;await te(10)}return e.volume!==t},Fn=/.*Version\/.*Safari\/.*/.test(v.navigator.userAgent),In=(e=jn())=>v.matchMedia(`(display-mode: standalone)`).matches&&Fn?!1:typeof e?.requestPictureInPicture==`function`,Ln=(e=jn())=>kn({documentElement:y,media:e}),Rn=Ln(),zn=In(),Bn=!!v.WebKitPlaybackTargetAvailabilityEvent,Vn=!!v.chrome,Hn=e=>bn(e.media,e=>[s.SUBTITLES,s.CAPTIONS].includes(e.kind)).sort((e,t)=>e.kind>=t.kind?1:-1),Un=e=>bn(e.media,e=>e.mode===c.SHOWING&&[s.SUBTITLES,s.CAPTIONS].includes(e.kind)),Wn=(e,t)=>{let n=Hn(e),r=Un(e),i=!!r.length;if(n.length){if(t===!1||i&&t!==!0)yn(c.DISABLED,n,r);else if(t===!0||!i&&t!==!1){let t=n[0],{options:i}=e;if(!i?.noSubtitlesLangPref){let e=v.localStorage.getItem(`media-chrome-pref-subtitles-lang`),r=e?[e,...v.navigator.languages]:v.navigator.languages,i=n.filter(e=>r.some(t=>e.language.toLowerCase().startsWith(t.split(`-`)[0]))).sort((e,t)=>r.findIndex(t=>e.language.toLowerCase().startsWith(t.split(`-`)[0]))-r.findIndex(e=>t.language.toLowerCase().startsWith(e.split(`-`)[0])));i[0]&&(t=i[0])}let{language:a,label:o,kind:s}=t;yn(c.DISABLED,n,r),yn(c.SHOWING,n,[{language:a,label:o,kind:s}])}}},Gn=(e,t)=>e===t?!0:e==null||t==null||typeof e!=typeof t?!1:typeof e==`number`&&Number.isNaN(e)&&Number.isNaN(t)?!0:typeof e==`object`?Array.isArray(e)?Kn(e,t):Object.entries(e).every(([e,n])=>e in t&&Gn(n,t[e])):!1,Kn=(e,t)=>{let n=Array.isArray(e),r=Array.isArray(t);return n===r?n||r?e.length===t.length&&e.every((e,n)=>Gn(e,t[n])):!0:!1},qn=Object.values(d),Jn,Yn=Mn().then(e=>(Jn=e,Jn)),Xn=async(...e)=>{await Promise.all(e.filter(e=>e).map(async e=>{if(!(`localName`in e&&e instanceof v.HTMLElement))return;let t=e.localName;if(!t.includes(`-`))return;let n=v.customElements.get(t);n&&e instanceof n||(await v.customElements.whenDefined(t),v.customElements.upgrade(e))}))},Zn=new v.DOMParser,Qn=e=>e&&(Zn.parseFromString(e,`text/html`).body.textContent||e),$n={mediaError:{get(e,t){let{media:n}=e;if(t?.type!==`playing`)return n?.error},mediaEvents:[`emptied`,`error`,`playing`]},mediaErrorCode:{get(e,t){let{media:n}=e;if(t?.type!==`playing`)return n?.error?.code},mediaEvents:[`emptied`,`error`,`playing`]},mediaErrorMessage:{get(e,t){let{media:n}=e;if(t?.type!==`playing`)return n?.error?.message??``},mediaEvents:[`emptied`,`error`,`playing`]},mediaWidth:{get(e){let{media:t}=e;return t?.videoWidth??0},mediaEvents:[`resize`]},mediaHeight:{get(e){let{media:t}=e;return t?.videoHeight??0},mediaEvents:[`resize`]},mediaPaused:{get(e){let{media:t}=e;return t?.paused??!0},set(e,t){var n;let{media:r}=t;r&&(e?r.pause():(n=r.play())==null||n.catch(()=>{}))},mediaEvents:[`play`,`playing`,`pause`,`emptied`]},mediaHasPlayed:{get(e,t){let{media:n}=e;return n?t?t.type===`playing`:!n.paused:!1},mediaEvents:[`playing`,`emptied`]},mediaHasSeeked:{get(e,t){let{media:n}=e;return n?t?t.type===`seeking`:!!n.seeking:!1},mediaEvents:[`seeking`,`emptied`]},mediaEnded:{get(e){let{media:t}=e;return t?.ended??!1},mediaEvents:[`seeked`,`ended`,`emptied`]},mediaPlaybackRate:{get(e){let{media:t}=e;return t?.playbackRate??1},set(e,t){let{media:n}=t;n&&Number.isFinite(+e)&&(n.playbackRate=+e)},mediaEvents:[`ratechange`,`loadstart`]},mediaMuted:{get(e){let{media:t}=e;return t?.muted??!1},set(e,t){let{media:n,options:{noMutedPref:r}={}}=t;if(n){n.muted=e;try{let t=v.localStorage.getItem(`media-chrome-pref-muted`)!==null,i=n.hasAttribute(`muted`);if(r){t&&v.localStorage.removeItem(`media-chrome-pref-muted`);return}if(i&&!t)return;v.localStorage.setItem(`media-chrome-pref-muted`,e?`true`:`false`)}catch(e){console.debug(`Error setting muted pref`,e)}}},mediaEvents:[`volumechange`],stateOwnersUpdateHandlers:[(e,t)=>{let{options:{noMutedPref:n}}=t,{media:r}=t;if(!(!r||r.muted||n))try{let n=v.localStorage.getItem(`media-chrome-pref-muted`)===`true`;$n.mediaMuted.set(n,t),e(n)}catch(e){console.debug(`Error getting muted pref`,e)}}]},mediaLoop:{get(e){let{media:t}=e;return t?.loop},set(e,t){let{media:n}=t;n&&(n.loop=e)},mediaEvents:[`medialooprequest`]},mediaVolume:{get(e){let{media:t}=e;return t?.volume??1},set(e,t){let{media:n,options:{noVolumePref:r}={}}=t;if(n){try{e==null?v.localStorage.removeItem(`media-chrome-pref-volume`):!n.hasAttribute(`muted`)&&!r&&v.localStorage.setItem(`media-chrome-pref-volume`,e.toString())}catch(e){console.debug(`Error setting volume pref`,e)}Number.isFinite(+e)&&(n.volume=+e)}},mediaEvents:[`volumechange`],stateOwnersUpdateHandlers:[(e,t)=>{let{options:{noVolumePref:n}}=t;if(!n)try{let{media:n}=t;if(!n)return;let r=v.localStorage.getItem(`media-chrome-pref-volume`);if(r==null)return;$n.mediaVolume.set(+r,t),e(+r)}catch(e){console.debug(`Error getting volume pref`,e)}}]},mediaVolumeLevel:{get(e){let{media:t}=e;return t?.volume===void 0?`high`:t.muted||t.volume===0?`off`:t.volume<.5?`low`:t.volume<.75?`medium`:`high`},mediaEvents:[`volumechange`]},mediaCurrentTime:{get(e){let{media:t}=e;return t?.currentTime??0},set(e,t){let{media:n}=t;n&&g(e)&&(n.currentTime=e)},mediaEvents:[`timeupdate`,`loadedmetadata`,`seeking`]},mediaDuration:{get(e){let{media:t,options:{defaultDuration:n}={}}=e;return n&&(!t||!t.duration||Number.isNaN(t.duration)||!Number.isFinite(t.duration))?n:Number.isFinite(t?.duration)?t.duration:NaN},mediaEvents:[`durationchange`,`loadedmetadata`,`emptied`]},mediaLoading:{get(e){let{media:t}=e;return t?.readyState<3},mediaEvents:[`waiting`,`playing`,`emptied`]},mediaSeekable:{get(e){let{media:t}=e;if(!t?.seekable?.length)return;let n=t.seekable.start(0),r=t.seekable.end(t.seekable.length-1);if(n||r)return[Number(n.toFixed(3)),Number(r.toFixed(3))]},mediaEvents:[`loadedmetadata`,`emptied`,`progress`,`seekablechange`]},mediaBuffered:{get(e){let{media:t}=e,n=t?.buffered??[];return Array.from(n).map((e,t)=>[Number(n.start(t).toFixed(3)),Number(n.end(t).toFixed(3))])},mediaEvents:[`progress`,`emptied`]},mediaStreamType:{get(e){let{media:t,options:{defaultStreamType:n}={}}=e,r=[d.LIVE,d.ON_DEMAND].includes(n)?n:void 0;if(!t)return r;let{streamType:i}=t;if(qn.includes(i))return i===d.UNKNOWN?r:i;let a=t.duration;return a===1/0?d.LIVE:Number.isFinite(a)?d.ON_DEMAND:r},mediaEvents:[`emptied`,`durationchange`,`loadedmetadata`,`streamtypechange`]},mediaTargetLiveWindow:{get(e){let{media:t}=e;if(!t)return NaN;let{targetLiveWindow:n}=t,r=$n.mediaStreamType.get(e);return(n==null||Number.isNaN(n))&&r===d.LIVE?0:n},mediaEvents:[`emptied`,`durationchange`,`loadedmetadata`,`streamtypechange`,`targetlivewindowchange`]},mediaTimeIsLive:{get(e){let{media:t,options:{liveEdgeOffset:n=10}={}}=e;if(!t)return!1;if(typeof t.liveEdgeStart==`number`)return!Number.isNaN(t.liveEdgeStart)&&t.currentTime>=t.liveEdgeStart;if($n.mediaStreamType.get(e)!==d.LIVE)return!1;let r=t.seekable;if(!r)return!0;if(!r.length)return!1;let i=r.end(r.length-1)-n;return t.currentTime>=i},mediaEvents:[`playing`,`timeupdate`,`progress`,`waiting`,`emptied`]},mediaSubtitlesList:{get(e){return Hn(e).map(({kind:e,label:t,language:n})=>({kind:e,label:t,language:n}))},mediaEvents:[`loadstart`],textTracksEvents:[`addtrack`,`removetrack`]},mediaSubtitlesShowing:{get(e){return Un(e).map(({kind:e,label:t,language:n})=>({kind:e,label:t,language:n}))},mediaEvents:[`loadstart`],textTracksEvents:[`addtrack`,`removetrack`,`change`],stateOwnersUpdateHandlers:[(e,t)=>{var n,r;let{media:i,options:a}=t;if(!i)return;let o=e=>{a.defaultSubtitles&&(!e||[s.CAPTIONS,s.SUBTITLES].includes(e?.track?.kind))&&Wn(t,!0)};return i.addEventListener(`loadstart`,o),(n=i.textTracks)==null||n.addEventListener(`addtrack`,o),(r=i.textTracks)==null||r.addEventListener(`removetrack`,o),()=>{var e,t;i.removeEventListener(`loadstart`,o),(e=i.textTracks)==null||e.removeEventListener(`addtrack`,o),(t=i.textTracks)==null||t.removeEventListener(`removetrack`,o)}}]},mediaChaptersCues:{get(e){let{media:t}=e;if(!t)return[];let[n]=bn(t,{kind:s.CHAPTERS});return Array.from(n?.cues??[]).map(({text:e,startTime:t,endTime:n})=>({text:Qn(e),startTime:t,endTime:n}))},mediaEvents:[`loadstart`,`loadedmetadata`],textTracksEvents:[`addtrack`,`removetrack`,`change`],stateOwnersUpdateHandlers:[(e,t)=>{let{media:n}=t;if(!n)return;let r=n.querySelector(`track[kind="chapters"][default][src]`),i=n.shadowRoot?.querySelector(`:is(video,audio) > track[kind="chapters"][default][src]`);return r?.addEventListener(`load`,e),i?.addEventListener(`load`,e),()=>{r?.removeEventListener(`load`,e),i?.removeEventListener(`load`,e)}}]},mediaIsPip:{get(e){let{media:t,documentElement:n}=e;if(!t||!n||!n.pictureInPictureElement)return!1;if(n.pictureInPictureElement===t)return!0;if(n.pictureInPictureElement instanceof HTMLMediaElement)return t.localName?.includes(`-`)?Ne(t,n.pictureInPictureElement):!1;if(n.pictureInPictureElement.localName.includes(`-`)){let e=n.pictureInPictureElement.shadowRoot;for(;e?.pictureInPictureElement;){if(e.pictureInPictureElement===t)return!0;e=e.pictureInPictureElement?.shadowRoot}}return!1},set(e,t){let{media:n}=t;if(n){if(e){if(!y.pictureInPictureEnabled){console.warn(`MediaChrome: Picture-in-picture is not enabled`);return}if(!n.requestPictureInPicture){console.warn(`MediaChrome: The current media does not support picture-in-picture`);return}let e=()=>{console.warn(`MediaChrome: The media is not ready for picture-in-picture. It must have a readyState > 0.`)};n.requestPictureInPicture().catch(t=>{if(t.code===11){if(!n.src){console.warn(`MediaChrome: The media is not ready for picture-in-picture. It must have a src set.`);return}if(n.readyState===0&&n.preload===`none`){let t=()=>{n.removeEventListener(`loadedmetadata`,r),n.preload=`none`},r=()=>{n.requestPictureInPicture().catch(e),t()};n.addEventListener(`loadedmetadata`,r),n.preload=`metadata`,setTimeout(()=>{n.readyState===0&&e(),t()},1e3)}else throw t}else throw t})}else y.pictureInPictureElement&&y.exitPictureInPicture()}},mediaEvents:[`enterpictureinpicture`,`leavepictureinpicture`]},mediaRenditionList:{get(e){let{media:t}=e;return[...t?.videoRenditions??[]].map(e=>({...e}))},mediaEvents:[`emptied`,`loadstart`],videoRenditionsEvents:[`addrendition`,`removerendition`]},mediaRenditionSelected:{get(e){let{media:t}=e;return t?.videoRenditions?.[t.videoRenditions?.selectedIndex]?.id},set(e,t){let{media:n}=t;if(!n?.videoRenditions){console.warn(`MediaController: Rendition selection not supported by this media.`);return}let r=e,i=Array.prototype.findIndex.call(n.videoRenditions,e=>e.id==r);n.videoRenditions.selectedIndex!=i&&(n.videoRenditions.selectedIndex=i)},mediaEvents:[`emptied`],videoRenditionsEvents:[`addrendition`,`removerendition`,`change`]},mediaAudioTrackList:{get(e){let{media:t}=e;return[...t?.audioTracks??[]]},mediaEvents:[`emptied`,`loadstart`],audioTracksEvents:[`addtrack`,`removetrack`]},mediaAudioTrackEnabled:{get(e){let{media:t}=e;return[...t?.audioTracks??[]].find(e=>e.enabled)?.id},set(e,t){let{media:n}=t;if(!n?.audioTracks){console.warn(`MediaChrome: Audio track selection not supported by this media.`);return}let r=e;for(let e of n.audioTracks)e.enabled=r==e.id},mediaEvents:[`emptied`],audioTracksEvents:[`addtrack`,`removetrack`,`change`]},mediaIsFullscreen:{get(e){return Dn(e)},set(e,t,n){var r;e?(Sn(t),n.detail&&!t.media?.inert&&((r=t.media)==null||r.focus())):wn(t)},rootEvents:[`fullscreenchange`,`webkitfullscreenchange`],mediaEvents:[`webkitbeginfullscreen`,`webkitendfullscreen`,`webkitpresentationmodechanged`]},mediaIsCasting:{get(e){let{media:t}=e;return!t?.remote||t.remote?.state===`disconnected`?!1:t.remote.state===`connected`},set(e,t){let{media:n}=t;n&&(e&&n.remote?.state!==`disconnected`||(e||n.remote?.state===`connected`)&&(typeof n.remote.prompt==`function`?n.remote.prompt().catch(()=>{}):console.warn(`MediaChrome: Casting is not supported in this environment`)))},remoteEvents:[`connect`,`connecting`,`disconnect`]},mediaIsAirplaying:{get(){return!1},set(e,t){let{media:n}=t;n&&(n.webkitShowPlaybackTargetPicker&&v.WebKitPlaybackTargetAvailabilityEvent?n.webkitShowPlaybackTargetPicker():console.error(`MediaChrome: received a request to select AirPlay but AirPlay is not supported in this environment`))},mediaEvents:[`webkitcurrentplaybacktargetiswirelesschanged`]},mediaFullscreenUnavailable:{get(e){let{media:t}=e;if(!Rn||!Ln(t))return u.UNSUPPORTED}},mediaPipUnavailable:{get(e){let{media:t}=e;if(!zn||!In(t))return u.UNSUPPORTED;if(t?.disablePictureInPicture)return u.UNAVAILABLE}},mediaVolumeUnavailable:{get(e){let{media:t}=e;if(Jn===!1||t?.volume==null)return u.UNSUPPORTED},stateOwnersUpdateHandlers:[e=>{Jn??Yn.then(t=>e(t?void 0:u.UNSUPPORTED))}]},mediaCastUnavailable:{get(e,{availability:t=`not-available`}={}){let{media:n}=e;if(!Vn||!n?.remote?.state)return u.UNSUPPORTED;if(t!=null&&t!==`available`)return u.UNAVAILABLE},stateOwnersUpdateHandlers:[(e,t)=>{var n;let{media:r}=t;if(r)return r.disableRemotePlayback||r.hasAttribute(`disableremoteplayback`)||(n=r?.remote)==null||n.watchAvailability(t=>{e({availability:t?`available`:`not-available`})}).catch(t=>{t.name===`NotSupportedError`?e({availability:null}):e({availability:`not-available`})}),()=>{var e;(e=r?.remote)==null||e.cancelWatchAvailability().catch(()=>{})}}]},mediaAirplayUnavailable:{get(e,t){if(!Bn)return u.UNSUPPORTED;if(t?.availability===`not-available`)return u.UNAVAILABLE},mediaEvents:[`webkitplaybacktargetavailabilitychanged`],stateOwnersUpdateHandlers:[(e,t)=>{var n;let{media:r}=t;if(r)return r.disableRemotePlayback||r.hasAttribute(`disableremoteplayback`)||(n=r?.remote)==null||n.watchAvailability(t=>{e({availability:t?`available`:`not-available`})}).catch(t=>{t.name===`NotSupportedError`?e({availability:null}):e({availability:`not-available`})}),()=>{var e;(e=r?.remote)==null||e.cancelWatchAvailability().catch(()=>{})}}]},mediaRenditionUnavailable:{get(e){let{media:t}=e;if(!t?.videoRenditions)return u.UNSUPPORTED;if(!t.videoRenditions?.length)return u.UNAVAILABLE},mediaEvents:[`emptied`,`loadstart`],videoRenditionsEvents:[`addrendition`,`removerendition`]},mediaAudioTrackUnavailable:{get(e){let{media:t}=e;if(!t?.audioTracks)return u.UNSUPPORTED;if((t.audioTracks?.length??0)<=1)return u.UNAVAILABLE},mediaEvents:[`emptied`,`loadstart`],audioTracksEvents:[`addtrack`,`removetrack`]},mediaLang:{get(e){let{options:{mediaLang:t}={}}=e;return t??`en`}}},er={[e.MEDIA_PREVIEW_REQUEST](e,t,{detail:n}){let{media:r}=t,i=n??void 0,a,o;if(r&&i!=null){let[e]=bn(r,{kind:s.METADATA,label:`thumbnails`}),t=Array.prototype.find.call(e?.cues??[],(e,t,n)=>t===0?e.endTime>i:t===n.length-1?e.startTime<=i:e.startTime<=i&&e.endTime>i);if(t){let e=/'^(?:[a-z]+:)?\/\//i.test(t.text)?void 0:r?.querySelector(`track[label="thumbnails"]`)?.src,n=new URL(t.text,e);o=new URLSearchParams(n.hash).get(`#xywh`).split(`,`).map(e=>+e),a=n.href}}let c=e.mediaDuration.get(t),l=e.mediaChaptersCues.get(t).find((e,t,n)=>t===n.length-1&&c===e.endTime?e.startTime<=i&&e.endTime>=i:e.startTime<=i&&e.endTime>i)?.text;return n!=null&&l==null&&(l=``),{mediaPreviewTime:i,mediaPreviewImage:a,mediaPreviewCoords:o,mediaPreviewChapter:l}},[e.MEDIA_PAUSE_REQUEST](e,t){e.mediaPaused.set(!0,t)},[e.MEDIA_PLAY_REQUEST](e,t){let n=e.mediaStreamType.get(t)===d.LIVE,r=!t.options?.noAutoSeekToLive,i=e.mediaTargetLiveWindow.get(t)>0;if(n&&r&&!i){let n=e.mediaSeekable.get(t)?.[1];if(n){let r=n-(t.options?.seekToLiveOffset??0);e.mediaCurrentTime.set(r,t)}}e.mediaPaused.set(!1,t)},[e.MEDIA_PLAYBACK_RATE_REQUEST](e,t,{detail:n}){let r=n;e.mediaPlaybackRate.set(r,t)},[e.MEDIA_MUTE_REQUEST](e,t){e.mediaMuted.set(!0,t)},[e.MEDIA_UNMUTE_REQUEST](e,t){e.mediaVolume.get(t)||e.mediaVolume.set(.25,t),e.mediaMuted.set(!1,t)},[e.MEDIA_LOOP_REQUEST](e,t,{detail:n}){let r=!!n;return e.mediaLoop.set(r,t),{mediaLoop:r}},[e.MEDIA_VOLUME_REQUEST](e,t,{detail:n}){let r=n;r&&e.mediaMuted.get(t)&&e.mediaMuted.set(!1,t),e.mediaVolume.set(r,t)},[e.MEDIA_SEEK_REQUEST](e,t,{detail:n}){let r=n;e.mediaCurrentTime.set(r,t)},[e.MEDIA_SEEK_TO_LIVE_REQUEST](e,t){let n=e.mediaSeekable.get(t)?.[1];if(Number.isNaN(Number(n)))return;let r=n-(t.options?.seekToLiveOffset??0);e.mediaCurrentTime.set(r,t)},[e.MEDIA_SHOW_SUBTITLES_REQUEST](e,t,{detail:n}){let{options:r}=t,i=Hn(t),a=mn(n),o=a[0]?.language;o&&!r.noSubtitlesLangPref&&v.localStorage.setItem(`media-chrome-pref-subtitles-lang`,o),yn(c.SHOWING,i,a)},[e.MEDIA_DISABLE_SUBTITLES_REQUEST](e,t,{detail:n}){let r=Hn(t),i=n??[];yn(c.DISABLED,r,i)},[e.MEDIA_TOGGLE_SUBTITLES_REQUEST](e,t,{detail:n}){Wn(t,n)},[e.MEDIA_RENDITION_REQUEST](e,t,{detail:n}){let r=n;e.mediaRenditionSelected.set(r,t)},[e.MEDIA_AUDIO_TRACK_REQUEST](e,t,{detail:n}){let r=n;e.mediaAudioTrackEnabled.set(r,t)},[e.MEDIA_ENTER_PIP_REQUEST](e,t){e.mediaIsFullscreen.get(t)&&e.mediaIsFullscreen.set(!1,t),e.mediaIsPip.set(!0,t)},[e.MEDIA_EXIT_PIP_REQUEST](e,t){e.mediaIsPip.set(!1,t)},[e.MEDIA_ENTER_FULLSCREEN_REQUEST](e,t,n){e.mediaIsPip.get(t)&&e.mediaIsPip.set(!1,t),e.mediaIsFullscreen.set(!0,t,n)},[e.MEDIA_EXIT_FULLSCREEN_REQUEST](e,t){e.mediaIsFullscreen.set(!1,t)},[e.MEDIA_ENTER_CAST_REQUEST](e,t){e.mediaIsFullscreen.get(t)&&e.mediaIsFullscreen.set(!1,t),e.mediaIsCasting.set(!0,t)},[e.MEDIA_EXIT_CAST_REQUEST](e,t){e.mediaIsCasting.set(!1,t)},[e.MEDIA_AIRPLAY_REQUEST](e,t){e.mediaIsAirplaying.set(!0,t)}},tr=({media:e,fullscreenElement:t,documentElement:n,stateMediator:r=$n,requestMap:i=er,options:a={},monitorStateOwnersOnlyWithSubscriptions:o=!0})=>{let s=[],c={options:{...a}},l=Object.freeze({mediaPreviewTime:void 0,mediaPreviewImage:void 0,mediaPreviewCoords:void 0,mediaPreviewChapter:void 0}),u=e=>{e!=null&&(Gn(e,l)||(l=Object.freeze({...l,...e}),s.forEach(e=>e(l))))},d=()=>{let e=Object.entries(r).reduce((e,[t,{get:n}])=>(e[t]=n(c),e),{});u(e)},f={},p,m=async(e,t)=>{let n=!!p;if(p={...c,...p??{},...e},n)return;await Xn(...Object.values(e));let i=s.length>0&&t===0&&o,a=c.media!==p.media,l=c.media?.textTracks!==p.media?.textTracks,m=c.media?.videoRenditions!==p.media?.videoRenditions,h=c.media?.audioTracks!==p.media?.audioTracks,ee=c.media?.remote!==p.media?.remote,g=c.documentElement!==p.documentElement,te=!!c.media&&(a||i),ne=!!c.media?.textTracks&&(l||i),re=!!c.media?.videoRenditions&&(m||i),ie=!!c.media?.audioTracks&&(h||i),ae=!!c.media?.remote&&(ee||i),oe=!!c.documentElement&&(g||i),se=te||ne||re||ie||ae||oe,ce=s.length===0&&t===1&&o,le=!!p.media&&(a||ce),_=!!p.media?.textTracks&&(l||ce),ue=!!p.media?.videoRenditions&&(m||ce),de=!!p.media?.audioTracks&&(h||ce),fe=!!p.media?.remote&&(ee||ce),pe=!!p.documentElement&&(g||ce),me=le||_||ue||de||fe||pe;se||me?(Object.entries(r).forEach(([e,{get:t,mediaEvents:n=[],textTracksEvents:r=[],videoRenditionsEvents:i=[],audioTracksEvents:a=[],remoteEvents:o=[],rootEvents:s=[],stateOwnersUpdateHandlers:l=[]}])=>{f[e]||(f[e]={});let d=n=>{let r=t(c,n);u({[e]:r})},m;m=f[e].mediaEvents,n.forEach(t=>{m&&te&&(c.media.removeEventListener(t,m),f[e].mediaEvents=void 0),le&&(p.media.addEventListener(t,d),f[e].mediaEvents=d)}),m=f[e].textTracksEvents,r.forEach(t=>{var n,r;m&&ne&&((n=c.media.textTracks)==null||n.removeEventListener(t,m),f[e].textTracksEvents=void 0),_&&((r=p.media.textTracks)==null||r.addEventListener(t,d),f[e].textTracksEvents=d)}),m=f[e].videoRenditionsEvents,i.forEach(t=>{var n,r;m&&re&&((n=c.media.videoRenditions)==null||n.removeEventListener(t,m),f[e].videoRenditionsEvents=void 0),ue&&((r=p.media.videoRenditions)==null||r.addEventListener(t,d),f[e].videoRenditionsEvents=d)}),m=f[e].audioTracksEvents,a.forEach(t=>{var n,r;m&&ie&&((n=c.media.audioTracks)==null||n.removeEventListener(t,m),f[e].audioTracksEvents=void 0),de&&((r=p.media.audioTracks)==null||r.addEventListener(t,d),f[e].audioTracksEvents=d)}),m=f[e].remoteEvents,o.forEach(t=>{var n,r;m&&ae&&((n=c.media.remote)==null||n.removeEventListener(t,m),f[e].remoteEvents=void 0),fe&&((r=p.media.remote)==null||r.addEventListener(t,d),f[e].remoteEvents=d)}),m=f[e].rootEvents,s.forEach(t=>{m&&oe&&(c.documentElement.removeEventListener(t,m),f[e].rootEvents=void 0),pe&&(p.documentElement.addEventListener(t,d),f[e].rootEvents=d)});let h=f[e].stateOwnersUpdateHandlers;if(h&&se&&(Array.isArray(h)?h:[h]).forEach(e=>{typeof e==`function`&&e()}),me){let t=l.map(e=>e(d,p)).filter(e=>typeof e==`function`);f[e].stateOwnersUpdateHandlers=t.length===1?t[0]:t}else se&&(f[e].stateOwnersUpdateHandlers=void 0)}),Object.entries(p).forEach(([e,t])=>{c[e]=t}),d(),p=void 0):(Object.entries(p).forEach(([e,t])=>{c[e]=t}),d(),p=void 0)};return m({media:e,fullscreenElement:t,documentElement:n,options:a}),{dispatch(e){let{type:t,detail:n}=e;i[t]&&l.mediaErrorCode==null?u(i[t](r,c,e)):t===`mediaelementchangerequest`?m({media:n}):t===`fullscreenelementchangerequest`?m({fullscreenElement:n}):t===`documentelementchangerequest`?m({documentElement:n}):t===`optionschangerequest`&&(Object.entries(n??{}).forEach(([e,t])=>{c.options[e]=t}),d())},getState(){return l},subscribe(e){return m({},s.length+1),s.push(e),e(l),()=>{let t=s.indexOf(e);t>=0&&(m({},s.length-1),s.splice(t,1))}}}},nr=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},F=(e,t,n)=>(nr(e,t,`read from private field`),n?n.call(e):t.get(e)),I=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},L=(e,t,n,r)=>(nr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),rr=(e,t,n)=>(nr(e,t,`access private method`),n),ir,ar,R,z,or,sr,cr,lr,ur,dr,fr,pr,mr,hr,gr,_r,vr,yr=[`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Enter`,` `,`f`,`m`,`k`,`c`,`l`,`j`,`>`,`<`,`p`],br=10,xr=.025,Sr=.25,Cr=.25,wr=2,B={DEFAULT_SUBTITLES:`defaultsubtitles`,DEFAULT_STREAM_TYPE:`defaultstreamtype`,DEFAULT_DURATION:`defaultduration`,FULLSCREEN_ELEMENT:`fullscreenelement`,HOTKEYS:`hotkeys`,KEYBOARD_BACKWARD_SEEK_OFFSET:`keyboardbackwardseekoffset`,KEYBOARD_FORWARD_SEEK_OFFSET:`keyboardforwardseekoffset`,KEYBOARD_DOWN_VOLUME_STEP:`keyboarddownvolumestep`,KEYBOARD_UP_VOLUME_STEP:`keyboardupvolumestep`,KEYS_USED:`keysused`,LANG:`lang`,LOOP:`loop`,LIVE_EDGE_OFFSET:`liveedgeoffset`,NO_AUTO_SEEK_TO_LIVE:`noautoseektolive`,NO_DEFAULT_STORE:`nodefaultstore`,NO_HOTKEYS:`nohotkeys`,NO_MUTED_PREF:`nomutedpref`,NO_SUBTITLES_LANG_PREF:`nosubtitleslangpref`,NO_VOLUME_PREF:`novolumepref`,SEEK_TO_LIVE_OFFSET:`seektoliveoffset`},Tr=class extends bt{constructor(){super(),I(this,ur),I(this,pr),I(this,hr),I(this,_r),this.mediaStateReceivers=[],this.associatedElementSubscriptions=new Map,I(this,ir,new un(this,B.HOTKEYS)),I(this,ar,void 0),I(this,R,void 0),I(this,z,null),I(this,or,void 0),I(this,sr,void 0),I(this,cr,e=>{var t;(t=F(this,R))==null||t.dispatch(e)}),I(this,lr,void 0),I(this,fr,e=>{let{key:t,shiftKey:n}=e;n&&(t===`/`||t===`?`)||yr.includes(t)?this.keyboardShortcutHandler(e):this.removeEventListener(`keyup`,F(this,fr))}),this.associateElement(this);let e={};L(this,or,t=>{Object.entries(t).forEach(([t,n])=>{if(t in e&&e[t]===n)return;this.propagateMediaState(t,n);let r=t.toLowerCase(),i=new v.CustomEvent(o[r],{composed:!0,detail:n});this.dispatchEvent(i)}),e=t})}static get observedAttributes(){return super.observedAttributes.concat(B.NO_HOTKEYS,B.HOTKEYS,B.DEFAULT_STREAM_TYPE,B.DEFAULT_SUBTITLES,B.DEFAULT_DURATION,B.NO_MUTED_PREF,B.NO_VOLUME_PREF,B.LANG,B.LOOP,B.LIVE_EDGE_OFFSET,B.SEEK_TO_LIVE_OFFSET,B.NO_AUTO_SEEK_TO_LIVE)}get mediaStore(){return F(this,R)}set mediaStore(e){var t;F(this,R)&&((t=F(this,sr))==null||t.call(this),L(this,sr,void 0)),L(this,R,e),!F(this,R)&&!this.hasAttribute(B.NO_DEFAULT_STORE)?rr(this,ur,dr).call(this):L(this,sr,F(this,R)?.subscribe(F(this,or)))}get fullscreenElement(){return F(this,ar)??this}set fullscreenElement(e){var t;this.hasAttribute(B.FULLSCREEN_ELEMENT)&&this.removeAttribute(B.FULLSCREEN_ELEMENT),L(this,ar,e),(t=F(this,R))==null||t.dispatch({type:`fullscreenelementchangerequest`,detail:this.fullscreenElement})}get defaultSubtitles(){return C(this,B.DEFAULT_SUBTITLES)}set defaultSubtitles(e){w(this,B.DEFAULT_SUBTITLES,e)}get defaultStreamType(){return T(this,B.DEFAULT_STREAM_TYPE)}set defaultStreamType(e){E(this,B.DEFAULT_STREAM_TYPE,e)}get defaultDuration(){return x(this,B.DEFAULT_DURATION)}set defaultDuration(e){S(this,B.DEFAULT_DURATION,e)}get noHotkeys(){return C(this,B.NO_HOTKEYS)}set noHotkeys(e){w(this,B.NO_HOTKEYS,e)}get keysUsed(){return T(this,B.KEYS_USED)}set keysUsed(e){E(this,B.KEYS_USED,e)}get liveEdgeOffset(){return x(this,B.LIVE_EDGE_OFFSET)}set liveEdgeOffset(e){S(this,B.LIVE_EDGE_OFFSET,e)}get noAutoSeekToLive(){return C(this,B.NO_AUTO_SEEK_TO_LIVE)}set noAutoSeekToLive(e){w(this,B.NO_AUTO_SEEK_TO_LIVE,e)}get noVolumePref(){return C(this,B.NO_VOLUME_PREF)}set noVolumePref(e){w(this,B.NO_VOLUME_PREF,e)}get noMutedPref(){return C(this,B.NO_MUTED_PREF)}set noMutedPref(e){w(this,B.NO_MUTED_PREF,e)}get noSubtitlesLangPref(){return C(this,B.NO_SUBTITLES_LANG_PREF)}set noSubtitlesLangPref(e){w(this,B.NO_SUBTITLES_LANG_PREF,e)}get noDefaultStore(){return C(this,B.NO_DEFAULT_STORE)}set noDefaultStore(e){w(this,B.NO_DEFAULT_STORE,e)}get resolvedLang(){return le()}attributeChangedCallback(t,n,r){var i,a,o,s,c,l,u,d,f,p;if(super.attributeChangedCallback(t,n,r),t===B.NO_HOTKEYS)r!==n&&r===``?(this.hasAttribute(B.HOTKEYS)&&console.warn("Media Chrome: Both `hotkeys` and `nohotkeys` have been set. All hotkeys will be disabled."),this.disableHotkeys()):r!==n&&r===null&&this.enableHotkeys(),rr(this,hr,gr).call(this);else if(t===B.HOTKEYS)F(this,ir).value=r,rr(this,hr,gr).call(this);else if(t===B.DEFAULT_SUBTITLES&&r!==n)(i=F(this,R))==null||i.dispatch({type:`optionschangerequest`,detail:{defaultSubtitles:this.hasAttribute(B.DEFAULT_SUBTITLES)}});else if(t===B.DEFAULT_STREAM_TYPE)(a=F(this,R))==null||a.dispatch({type:`optionschangerequest`,detail:{defaultStreamType:this.getAttribute(B.DEFAULT_STREAM_TYPE)??void 0}});else if(t===B.LIVE_EDGE_OFFSET&&r!==n)(o=F(this,R))==null||o.dispatch({type:`optionschangerequest`,detail:{liveEdgeOffset:this.hasAttribute(B.LIVE_EDGE_OFFSET)?+this.getAttribute(B.LIVE_EDGE_OFFSET):void 0,seekToLiveOffset:this.hasAttribute(B.SEEK_TO_LIVE_OFFSET)?+this.getAttribute(B.SEEK_TO_LIVE_OFFSET):this.hasAttribute(B.LIVE_EDGE_OFFSET)?+this.getAttribute(B.LIVE_EDGE_OFFSET):void 0}});else if(t===B.SEEK_TO_LIVE_OFFSET&&r!==n)(s=F(this,R))==null||s.dispatch({type:`optionschangerequest`,detail:{seekToLiveOffset:this.hasAttribute(B.SEEK_TO_LIVE_OFFSET)?+this.getAttribute(B.SEEK_TO_LIVE_OFFSET):this.hasAttribute(B.LIVE_EDGE_OFFSET)?+this.getAttribute(B.LIVE_EDGE_OFFSET):void 0}});else if(t===B.NO_AUTO_SEEK_TO_LIVE)(c=F(this,R))==null||c.dispatch({type:`optionschangerequest`,detail:{noAutoSeekToLive:this.hasAttribute(B.NO_AUTO_SEEK_TO_LIVE)}});else if(t===B.FULLSCREEN_ELEMENT){let e=r?this.getRootNode()?.getElementById(r):void 0;L(this,ar,e),(l=F(this,R))==null||l.dispatch({type:`fullscreenelementchangerequest`,detail:this.fullscreenElement})}else t===B.LANG&&r!==n?(oe(r),(u=F(this,R))==null||u.dispatch({type:`optionschangerequest`,detail:{mediaLang:r}})):t===B.LOOP&&r!==n?(d=F(this,R))==null||d.dispatch({type:e.MEDIA_LOOP_REQUEST,detail:r!=null}):t===B.NO_VOLUME_PREF&&r!==n?(f=F(this,R))==null||f.dispatch({type:`optionschangerequest`,detail:{noVolumePref:this.hasAttribute(B.NO_VOLUME_PREF)}}):t===B.NO_MUTED_PREF&&r!==n&&((p=F(this,R))==null||p.dispatch({type:`optionschangerequest`,detail:{noMutedPref:this.hasAttribute(B.NO_MUTED_PREF)}}))}connectedCallback(){var t,n;this.associateElement(this),!F(this,R)&&!this.hasAttribute(B.NO_DEFAULT_STORE)&&rr(this,ur,dr).call(this),(t=F(this,R))==null||t.dispatch({type:`documentelementchangerequest`,detail:y}),(n=F(this,R))==null||n.dispatch({type:`fullscreenelementchangerequest`,detail:this.fullscreenElement}),super.connectedCallback(),F(this,R)&&!F(this,sr)&&L(this,sr,F(this,R)?.subscribe(F(this,or))),F(this,lr)!==void 0&&F(this,R)&&this.media&&setTimeout(()=>{var t;this.media?.textTracks?.length&&((t=F(this,R))==null||t.dispatch({type:e.MEDIA_TOGGLE_SUBTITLES_REQUEST,detail:F(this,lr)}))},0),this.hasAttribute(B.NO_HOTKEYS)?this.disableHotkeys():this.enableHotkeys()}disconnectedCallback(){var t,n,r,i,a;if((t=super.disconnectedCallback)==null||t.call(this),this.disableHotkeys(),F(this,R)){let t=F(this,R).getState();L(this,lr,!!t.mediaSubtitlesShowing?.length),(n=F(this,R))==null||n.dispatch({type:`fullscreenelementchangerequest`,detail:void 0}),(r=F(this,R))==null||r.dispatch({type:`documentelementchangerequest`,detail:void 0}),(i=F(this,R))==null||i.dispatch({type:e.MEDIA_TOGGLE_SUBTITLES_REQUEST,detail:!1})}F(this,sr)&&((a=F(this,sr))==null||a.call(this),L(this,sr,void 0)),this.unassociateElement(this),F(this,z)&&(F(this,z).remove(),L(this,z,null))}mediaSetCallback(e){var t;super.mediaSetCallback(e),(t=F(this,R))==null||t.dispatch({type:`mediaelementchangerequest`,detail:e}),e.hasAttribute(`tabindex`)||(e.tabIndex=-1)}mediaUnsetCallback(e){var t;super.mediaUnsetCallback(e),(t=F(this,R))==null||t.dispatch({type:`mediaelementchangerequest`,detail:void 0})}propagateMediaState(e,t){Ir(this.mediaStateReceivers,e,t)}associateElement(t){if(!t)return;let{associatedElementSubscriptions:n}=this;if(n.has(t))return;let r=Lr(t,this.registerMediaStateReceiver.bind(this),this.unregisterMediaStateReceiver.bind(this));Object.values(e).forEach(e=>{t.addEventListener(e,F(this,cr))}),n.set(t,r)}unassociateElement(t){if(!t)return;let{associatedElementSubscriptions:n}=this;n.has(t)&&(n.get(t)(),n.delete(t),Object.values(e).forEach(e=>{t.removeEventListener(e,F(this,cr))}))}registerMediaStateReceiver(e){if(!e)return;let t=this.mediaStateReceivers;t.indexOf(e)>-1||(t.push(e),F(this,R)&&Object.entries(F(this,R).getState()).forEach(([t,n])=>{Ir([e],t,n)}))}unregisterMediaStateReceiver(e){let t=this.mediaStateReceivers,n=t.indexOf(e);n<0||t.splice(n,1)}enableHotkeys(){this.addEventListener(`keydown`,rr(this,pr,mr))}disableHotkeys(){this.removeEventListener(`keydown`,rr(this,pr,mr)),this.removeEventListener(`keyup`,F(this,fr))}get hotkeys(){return F(this,ir)}set hotkeys(e){E(this,B.HOTKEYS,e)}keyboardShortcutHandler(t){let n=t.target;if((n.getAttribute(B.KEYS_USED)?.split(` `)??n?.keysUsed??[]).map(e=>e===`Space`?` `:e).filter(Boolean).includes(t.key))return;let r,i,a;if(!F(this,ir).contains(Xt(t.key))&&(!t.shiftKey||t.key!==`/`&&t.key!==`?`||!F(this,ir).contains(`noshift+/`)))switch(t.key){case` `:case`k`:r=F(this,R).getState().mediaPaused?e.MEDIA_PLAY_REQUEST:e.MEDIA_PAUSE_REQUEST,this.dispatchEvent(new v.CustomEvent(r,{composed:!0,bubbles:!0}));break;case`m`:r=this.mediaStore.getState().mediaVolumeLevel===`off`?e.MEDIA_UNMUTE_REQUEST:e.MEDIA_MUTE_REQUEST,this.dispatchEvent(new v.CustomEvent(r,{composed:!0,bubbles:!0}));break;case`f`:r=this.mediaStore.getState().mediaIsFullscreen?e.MEDIA_EXIT_FULLSCREEN_REQUEST:e.MEDIA_ENTER_FULLSCREEN_REQUEST,this.dispatchEvent(new v.CustomEvent(r,{composed:!0,bubbles:!0}));break;case`c`:this.dispatchEvent(new v.CustomEvent(e.MEDIA_TOGGLE_SUBTITLES_REQUEST,{composed:!0,bubbles:!0}));break;case`ArrowLeft`:case`j`:{let t=this.hasAttribute(B.KEYBOARD_BACKWARD_SEEK_OFFSET)?+this.getAttribute(B.KEYBOARD_BACKWARD_SEEK_OFFSET):br;i=Math.max((this.mediaStore.getState().mediaCurrentTime??0)-t,0),a=new v.CustomEvent(e.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:i}),this.dispatchEvent(a);break}case`ArrowRight`:case`l`:{let t=this.hasAttribute(B.KEYBOARD_FORWARD_SEEK_OFFSET)?+this.getAttribute(B.KEYBOARD_FORWARD_SEEK_OFFSET):br;i=Math.max((this.mediaStore.getState().mediaCurrentTime??0)+t,0),a=new v.CustomEvent(e.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:i}),this.dispatchEvent(a);break}case`ArrowUp`:{let t=this.hasAttribute(B.KEYBOARD_UP_VOLUME_STEP)?+this.getAttribute(B.KEYBOARD_UP_VOLUME_STEP):xr;i=Math.min((this.mediaStore.getState().mediaVolume??1)+t,1),a=new v.CustomEvent(e.MEDIA_VOLUME_REQUEST,{composed:!0,bubbles:!0,detail:i}),this.dispatchEvent(a);break}case`ArrowDown`:{let t=this.hasAttribute(B.KEYBOARD_DOWN_VOLUME_STEP)?+this.getAttribute(B.KEYBOARD_DOWN_VOLUME_STEP):xr;i=Math.max((this.mediaStore.getState().mediaVolume??1)-t,0),a=new v.CustomEvent(e.MEDIA_VOLUME_REQUEST,{composed:!0,bubbles:!0,detail:i}),this.dispatchEvent(a);break}case`<`:{let t=this.mediaStore.getState().mediaPlaybackRate??1;i=Math.max(t-Sr,Cr).toFixed(2),a=new v.CustomEvent(e.MEDIA_PLAYBACK_RATE_REQUEST,{composed:!0,bubbles:!0,detail:i}),this.dispatchEvent(a);break}case`>`:{let t=this.mediaStore.getState().mediaPlaybackRate??1;i=Math.min(t+Sr,wr).toFixed(2),a=new v.CustomEvent(e.MEDIA_PLAYBACK_RATE_REQUEST,{composed:!0,bubbles:!0,detail:i}),this.dispatchEvent(a);break}case`/`:case`?`:t.shiftKey&&rr(this,_r,vr).call(this);break;case`p`:r=this.mediaStore.getState().mediaIsPip?e.MEDIA_EXIT_PIP_REQUEST:e.MEDIA_ENTER_PIP_REQUEST,a=new v.CustomEvent(r,{composed:!0,bubbles:!0}),this.dispatchEvent(a)}}};ir=new WeakMap,ar=new WeakMap,R=new WeakMap,z=new WeakMap,or=new WeakMap,sr=new WeakMap,cr=new WeakMap,lr=new WeakMap,ur=new WeakSet,dr=function(){this.mediaStore=tr({media:this.media,fullscreenElement:this.fullscreenElement,options:{defaultSubtitles:this.hasAttribute(B.DEFAULT_SUBTITLES),defaultDuration:this.hasAttribute(B.DEFAULT_DURATION)?+this.getAttribute(B.DEFAULT_DURATION):void 0,defaultStreamType:this.getAttribute(B.DEFAULT_STREAM_TYPE)??void 0,liveEdgeOffset:this.hasAttribute(B.LIVE_EDGE_OFFSET)?+this.getAttribute(B.LIVE_EDGE_OFFSET):void 0,seekToLiveOffset:this.hasAttribute(B.SEEK_TO_LIVE_OFFSET)?+this.getAttribute(B.SEEK_TO_LIVE_OFFSET):this.hasAttribute(B.LIVE_EDGE_OFFSET)?+this.getAttribute(B.LIVE_EDGE_OFFSET):void 0,noAutoSeekToLive:this.hasAttribute(B.NO_AUTO_SEEK_TO_LIVE),noVolumePref:this.hasAttribute(B.NO_VOLUME_PREF),noMutedPref:this.hasAttribute(B.NO_MUTED_PREF),noSubtitlesLangPref:this.hasAttribute(B.NO_SUBTITLES_LANG_PREF)}})},fr=new WeakMap,pr=new WeakSet,mr=function(e){let{metaKey:t,altKey:n,ctrlKey:r,key:i,shiftKey:a}=e,o=a&&(i===`/`||i===`?`);if(o&&F(this,z)?.open||t||n||r||!o&&!yr.includes(i)){this.removeEventListener(`keyup`,F(this,fr));return}let s=e.target,c=s instanceof HTMLElement&&(s.tagName.toLowerCase()===`media-volume-range`||s.tagName.toLowerCase()===`media-time-range`);[` `,`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`].includes(i)&&!F(this,ir).contains(Xt(i))&&!c&&e.preventDefault(),this.addEventListener(`keyup`,F(this,fr),{once:!0})},hr=new WeakSet,gr=function(){F(this,z)&&(F(this,z).hotkeys=F(this,ir).value||void 0,(this.noHotkeys||F(this,ir).contains(`noshift+/`))&&(F(this,z).open=!1))},_r=new WeakSet,vr=function(){F(this,z)||(L(this,z,y.createElement(`media-keyboard-shortcuts-dialog`)),rr(this,hr,gr).call(this),this.appendChild(F(this,z))),F(this,z).open=!0};var Er=Object.values(i),Dr=Object.values(n),Or=e=>{var n;let{observedAttributes:r}=e.constructor;!r&&e.nodeName?.includes(`-`)&&(v.customElements.upgrade(e),{observedAttributes:r}=e.constructor);let i=((n=(e?.getAttribute)?.call(e,t.MEDIA_CHROME_ATTRIBUTES))?.split)?.call(n,/\s+/);return Array.isArray(r||i)?(r||i).filter(e=>Er.includes(e)):[]},kr=e=>(e.nodeName?.includes(`-`)&&v.customElements.get(e.nodeName?.toLowerCase())&&!(e instanceof v.customElements.get(e.nodeName.toLowerCase()))&&v.customElements.upgrade(e),Dr.some(t=>t in e)),Ar=e=>kr(e)||!!Or(e).length,jr=e=>(e?.join)?.call(e,`:`),Mr={[i.MEDIA_SUBTITLES_LIST]:gn,[i.MEDIA_SUBTITLES_SHOWING]:gn,[i.MEDIA_SEEKABLE]:jr,[i.MEDIA_BUFFERED]:e=>e?.map(jr).join(` `),[i.MEDIA_PREVIEW_COORDS]:e=>e?.join(` `),[i.MEDIA_RENDITION_LIST]:p,[i.MEDIA_AUDIO_TRACK_LIST]:h},Nr=async(e,t,n)=>{if(e.isConnected||await te(0),typeof n==`boolean`||n==null)return w(e,t,n);if(typeof n==`number`)return S(e,t,n);if(typeof n==`string`)return E(e,t,n);if(Array.isArray(n)&&!n.length)return e.removeAttribute(t);let r=Mr[t]?.call(Mr,n)??n;return e.setAttribute(t,r)},Pr=e=>!!e.closest?.call(e,`*[slot="media"]`),Fr=(e,t)=>{if(Pr(e))return;let n=(e,t)=>{Ar(e)&&t(e);let{children:n=[]}=e??{},r=e?.shadowRoot?.children??[];[...n,...r].forEach(e=>Fr(e,t))},r=e?.nodeName.toLowerCase();r.includes(`-`)&&!Ar(e)?v.customElements.whenDefined(r).then(()=>{n(e,t)}):n(e,t)},Ir=(e,t,n)=>{e.forEach(e=>{if(t in e){e[t]=n;return}let r=Or(e),i=t.toLowerCase();r.includes(i)&&Nr(e,i,n)})},Lr=(n,r,i)=>{Fr(n,r);let a=e=>{r(e?.composedPath()[0]??e.target)},o=e=>{i(e?.composedPath()[0]??e.target)};n.addEventListener(e.REGISTER_MEDIA_STATE_RECEIVER,a),n.addEventListener(e.UNREGISTER_MEDIA_STATE_RECEIVER,o);let s=e=>{e.forEach(e=>{let{addedNodes:n=[],removedNodes:a=[],type:o,target:s,attributeName:c}=e;o===`childList`?(Array.prototype.forEach.call(n,e=>Fr(e,r)),Array.prototype.forEach.call(a,e=>Fr(e,i))):o===`attributes`&&c===t.MEDIA_CHROME_ATTRIBUTES&&(Ar(s)?r(s):i(s))})},c=[],l=e=>{let t=e.target;t.name!==`media`&&(c.forEach(e=>Fr(e,i)),c=[...t.assignedElements({flatten:!0})],c.forEach(e=>Fr(e,r)))};n.addEventListener(`slotchange`,l);let u=new MutationObserver(s);return u.observe(n,{childList:!0,attributes:!0,subtree:!0}),()=>{Fr(n,i),n.removeEventListener(`slotchange`,l),u.disconnect(),n.removeEventListener(e.REGISTER_MEDIA_STATE_RECEIVER,a),n.removeEventListener(e.UNREGISTER_MEDIA_STATE_RECEIVER,o)}};v.customElements.get(`media-controller`)||v.customElements.define(`media-controller`,Tr);var Rr={PLACEMENT:`placement`,BOUNDS:`bounds`},zr=class extends v.HTMLElement{constructor(){if(super(),this.updateXOffset=()=>{if(!Le(this,{checkOpacity:!1,checkVisibilityCSS:!1}))return;let e=this.placement;if(e===`left`||e===`right`){this.style.removeProperty(`--media-tooltip-offset-x`);return}let t=getComputedStyle(this),n=Pe(this,`#`+this.bounds)??Oe(this);if(!n)return;let{x:r,width:i}=n.getBoundingClientRect(),{x:a,width:o}=this.getBoundingClientRect(),s=a+o,c=r+i,l=t.getPropertyValue(`--media-tooltip-offset-x`),u=l?parseFloat(l.replace(`px`,``)):0,d=t.getPropertyValue(`--media-tooltip-container-margin`),f=d?parseFloat(d.replace(`px`,``)):0,p=a-r+u-f,m=s-c+u+f;p<0?this.style.setProperty(`--media-tooltip-offset-x`,`${p}px`):m>0?this.style.setProperty(`--media-tooltip-offset-x`,`${m}px`):this.style.removeProperty(`--media-tooltip-offset-x`)},!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}if(this.arrowEl=this.shadowRoot.querySelector(`#arrow`),Object.prototype.hasOwnProperty.call(this,`placement`)){let e=this.placement;delete this.placement,this.placement=e}}static get observedAttributes(){return[Rr.PLACEMENT,Rr.BOUNDS]}get placement(){return T(this,Rr.PLACEMENT)}set placement(e){E(this,Rr.PLACEMENT,e)}get bounds(){return T(this,Rr.BOUNDS)}set bounds(e){E(this,Rr.BOUNDS,e)}};zr.shadowRootOptions={mode:`open`},zr.getTemplateHTML=function(e){return`
    <style>
      :host {
        --_tooltip-background-color: var(--media-tooltip-background-color, var(--media-secondary-color, rgba(20, 20, 30, .7)));
        --_tooltip-background: var(--media-tooltip-background, var(--_tooltip-background-color));
        --_tooltip-arrow-half-width: calc(var(--media-tooltip-arrow-width, 12px) / 2);
        --_tooltip-arrow-height: var(--media-tooltip-arrow-height, 5px);
        --_tooltip-arrow-background: var(--media-tooltip-arrow-color, var(--_tooltip-background-color));
        position: relative;
        pointer-events: none;
        display: var(--media-tooltip-display, inline-flex);
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
        z-index: var(--media-tooltip-z-index, 1);
        background: var(--_tooltip-background);
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        font: var(--media-font,
          var(--media-font-weight, 400)
          var(--media-font-size, 13px) /
          var(--media-text-content-height, var(--media-control-height, 18px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        padding: var(--media-tooltip-padding, .35em .7em);
        border: var(--media-tooltip-border, none);
        border-radius: var(--media-tooltip-border-radius, 5px);
        filter: var(--media-tooltip-filter, drop-shadow(0 0 4px rgba(0, 0, 0, .2)));
        white-space: var(--media-tooltip-white-space, nowrap);
      }

      :host([hidden]) {
        display: none;
      }

      img, svg {
        display: inline-block;
      }

      #arrow {
        position: absolute;
        width: 0px;
        height: 0px;
        border-style: solid;
        display: var(--media-tooltip-arrow-display, block);
      }

      :host(:not([placement])),
      :host([placement="top"]) {
        position: absolute;
        bottom: calc(100% + var(--media-tooltip-distance, 12px));
        left: 50%;
        transform: translate(calc(-50% - var(--media-tooltip-offset-x, 0px)), 0);
      }
      :host(:not([placement])) #arrow,
      :host([placement="top"]) #arrow {
        top: 100%;
        left: 50%;
        border-width: var(--_tooltip-arrow-height) var(--_tooltip-arrow-half-width) 0 var(--_tooltip-arrow-half-width);
        border-color: var(--_tooltip-arrow-background) transparent transparent transparent;
        transform: translate(calc(-50% + var(--media-tooltip-offset-x, 0px)), 0);
      }

      :host([placement="right"]) {
        position: absolute;
        left: calc(100% + var(--media-tooltip-distance, 12px));
        top: 50%;
        transform: translate(0, -50%);
      }
      :host([placement="right"]) #arrow {
        top: 50%;
        right: 100%;
        border-width: var(--_tooltip-arrow-half-width) var(--_tooltip-arrow-height) var(--_tooltip-arrow-half-width) 0;
        border-color: transparent var(--_tooltip-arrow-background) transparent transparent;
        transform: translate(0, -50%);
      }

      :host([placement="bottom"]) {
        position: absolute;
        top: calc(100% + var(--media-tooltip-distance, 12px));
        left: 50%;
        transform: translate(calc(-50% - var(--media-tooltip-offset-x, 0px)), 0);
      }
      :host([placement="bottom"]) #arrow {
        bottom: 100%;
        left: 50%;
        border-width: 0 var(--_tooltip-arrow-half-width) var(--_tooltip-arrow-height) var(--_tooltip-arrow-half-width);
        border-color: transparent transparent var(--_tooltip-arrow-background) transparent;
        transform: translate(calc(-50% + var(--media-tooltip-offset-x, 0px)), 0);
      }

      :host([placement="left"]) {
        position: absolute;
        right: calc(100% + var(--media-tooltip-distance, 12px));
        top: 50%;
        transform: translate(0, -50%);
      }
      :host([placement="left"]) #arrow {
        top: 50%;
        left: 100%;
        border-width: var(--_tooltip-arrow-half-width) 0 var(--_tooltip-arrow-half-width) var(--_tooltip-arrow-height);
        border-color: transparent transparent transparent var(--_tooltip-arrow-background);
        transform: translate(0, -50%);
      }
      
      :host([placement="none"]) #arrow {
        display: none;
      }
    </style>
    <slot></slot>
    <div id="arrow"></div>
  `},v.customElements.get(`media-tooltip`)||v.customElements.define(`media-tooltip`,zr);var Br=zr,Vr=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},V=(e,t,n)=>(Vr(e,t,`read from private field`),n?n.call(e):t.get(e)),Hr=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ur=(e,t,n,r)=>(Vr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Wr=(e,t,n)=>(Vr(e,t,`access private method`),n),Gr,Kr,qr,Jr,Yr,Xr,Zr,Qr,$r,ei={TOOLTIP_PLACEMENT:`tooltipplacement`,DISABLED:`disabled`,NO_TOOLTIP:`notooltip`},H=class extends v.HTMLElement{constructor(){if(super(),Hr(this,qr),Hr(this,Qr),Hr(this,Gr,void 0),this.preventClick=!1,this.tooltipEl=null,Hr(this,Kr,e=>{this.preventClick||this.handleClick(e),setTimeout(V(this,Yr),0)}),Hr(this,Yr,()=>{var e,t;(t=(e=this.tooltipEl)?.updateXOffset)==null||t.call(e)}),Hr(this,Xr,e=>{let{key:t}=e;this.keysUsed.includes(t)?this.preventClick||this.handleClick(e):this.removeEventListener(`keyup`,V(this,Xr))}),Hr(this,Zr,e=>{let{metaKey:t,altKey:n,key:r}=e;t||n||!this.keysUsed.includes(r)?this.removeEventListener(`keyup`,V(this,Xr)):this.addEventListener(`keyup`,V(this,Xr),{once:!0})}),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes),t=this.constructor.getTemplateHTML(e);this.shadowRoot.setHTMLUnsafe?this.shadowRoot.setHTMLUnsafe(t):this.shadowRoot.innerHTML=t}this.tooltipEl=this.shadowRoot.querySelector(`media-tooltip`)}static get observedAttributes(){return[`disabled`,ei.TOOLTIP_PLACEMENT,t.MEDIA_CONTROLLER,i.MEDIA_LANG]}enable(){this.addEventListener(`click`,V(this,Kr)),this.addEventListener(`keydown`,V(this,Zr)),this.tabIndex=0}disable(){this.removeEventListener(`click`,V(this,Kr)),this.removeEventListener(`keydown`,V(this,Zr)),this.removeEventListener(`keyup`,V(this,Xr)),this.tabIndex=-1}attributeChangedCallback(e,n,r){var a,o,s,c;e===t.MEDIA_CONTROLLER?(n&&((o=(a=V(this,Gr))?.unassociateElement)==null||o.call(a,this),Ur(this,Gr,null)),r&&this.isConnected&&(Ur(this,Gr,this.getRootNode()?.getElementById(r)),(c=(s=V(this,Gr))?.associateElement)==null||c.call(s,this))):e===`disabled`&&r!==n?r==null?this.enable():this.disable():e===ei.TOOLTIP_PLACEMENT&&this.tooltipEl&&r!==n?this.tooltipEl.placement=r:e===i.MEDIA_LANG&&(this.shadowRoot.querySelector(`slot[name="tooltip-content"]`).innerHTML=this.constructor.getTooltipContentHTML()),Wr(this,qr,Jr).call(this)&&V(this,Yr).call(this)}connectedCallback(){var e,n;let{style:r}=b(this.shadowRoot,`:host`);r.setProperty(`display`,`var(--media-control-display, var(--${this.localName}-display, inline-flex))`),this.hasAttribute(`disabled`)?this.disable():this.enable(),this.setAttribute(`role`,`button`);let i=this.getAttribute(t.MEDIA_CONTROLLER);i&&(Ur(this,Gr,this.getRootNode()?.getElementById(i)),(n=(e=V(this,Gr))?.associateElement)==null||n.call(e,this)),v.customElements.whenDefined(`media-tooltip`).then(()=>Wr(this,Qr,$r).call(this))}disconnectedCallback(){var e,t;this.disable(),(t=(e=V(this,Gr))?.unassociateElement)==null||t.call(e,this),Ur(this,Gr,null),this.removeEventListener(`mouseenter`,V(this,Yr)),this.removeEventListener(`focus`,V(this,Yr)),this.removeEventListener(`click`,V(this,Kr))}get keysUsed(){return[`Enter`,` `]}get tooltipPlacement(){return T(this,ei.TOOLTIP_PLACEMENT)}set tooltipPlacement(e){E(this,ei.TOOLTIP_PLACEMENT,e)}get mediaController(){return T(this,t.MEDIA_CONTROLLER)}set mediaController(e){E(this,t.MEDIA_CONTROLLER,e)}get disabled(){return C(this,ei.DISABLED)}set disabled(e){w(this,ei.DISABLED,e)}get noTooltip(){return C(this,ei.NO_TOOLTIP)}set noTooltip(e){w(this,ei.NO_TOOLTIP,e)}handleClick(e){}};Gr=new WeakMap,Kr=new WeakMap,qr=new WeakSet,Jr=function(){try{return this.matches(`:hover, :focus-visible`)}catch{return this.matches(`:hover, :focus`)}},Yr=new WeakMap,Xr=new WeakMap,Zr=new WeakMap,Qr=new WeakSet,$r=function(){this.addEventListener(`mouseenter`,V(this,Yr)),this.addEventListener(`focus`,V(this,Yr)),this.addEventListener(`click`,V(this,Kr));let e=this.tooltipPlacement;e&&this.tooltipEl&&(this.tooltipEl.placement=e)},H.shadowRootOptions={mode:`open`},H.getTemplateHTML=function(e,t={}){return`
    <style>
      :host {
        position: relative;
        font: var(--media-font,
          var(--media-font-weight, bold)
          var(--media-font-size, 14px) /
          var(--media-text-content-height, var(--media-control-height, 24px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        padding: var(--media-button-padding, var(--media-control-padding, 10px));
        justify-content: var(--media-button-justify-content, center);
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
        box-sizing: border-box;
        transition: background .15s linear;
        pointer-events: auto;
        cursor: var(--media-cursor, pointer);
        -webkit-tap-highlight-color: transparent;
      }

      
      :host(:focus-visible) {
        box-shadow: var(--media-focus-box-shadow, inset 0 0 0 2px rgb(27 127 204 / .9));
        outline: 0;
      }
      
      :host(:where(:focus)) {
        box-shadow: none;
        outline: 0;
      }

      :host(:hover) {
        background: var(--media-control-hover-background, rgba(50 50 70 / .7));
      }

      slot[name="icon"] {
        display: inline-flex;
        align-items: center;
      }

      svg, img, ::slotted(svg), ::slotted(img) {
        width: var(--media-button-icon-width);
        height: var(--media-button-icon-height, var(--media-control-height, 24px));
        transform: var(--media-button-icon-transform);
        transition: var(--media-button-icon-transition);
        fill: var(--media-icon-color, var(--media-primary-color, rgb(238 238 238)));
        vertical-align: middle;
        max-width: 100%;
        max-height: 100%;
        min-width: 100%;
      }

      media-tooltip {
        
        max-width: 0;
        overflow-x: clip;
        opacity: 0;
        transition: opacity .3s, max-width 0s 9s;
      }

      :host(:hover) media-tooltip,
      :host(:focus-visible) media-tooltip {
        max-width: 100vw;
        opacity: 1;
        transition: opacity .3s;
      }

      :host([notooltip]) slot[name="tooltip"] {
        display: none;
      }
    </style>

    ${this.getSlotTemplateHTML(e,t)}

    <slot name="tooltip">
      <media-tooltip part="tooltip" aria-hidden="true">
        <template shadowrootmode="${Br.shadowRootOptions.mode}">
          ${Br.getTemplateHTML({})}
        </template>
        <slot name="tooltip-content">
          ${this.getTooltipContentHTML(e)}
        </slot>
      </media-tooltip>
    </slot>
  `},H.getSlotTemplateHTML=function(e,t){return`
    <slot></slot>
  `},H.getTooltipContentHTML=function(){return``},v.customElements.get(`media-chrome-button`)||v.customElements.define(`media-chrome-button`,H);var ti=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M22.13 3H3.87a.87.87 0 0 0-.87.87v13.26a.87.87 0 0 0 .87.87h3.4L9 16H5V5h16v11h-4l1.72 2h3.4a.87.87 0 0 0 .87-.87V3.87a.87.87 0 0 0-.86-.87Zm-8.75 11.44a.5.5 0 0 0-.76 0l-4.91 5.73a.5.5 0 0 0 .38.83h9.82a.501.501 0 0 0 .38-.83l-4.91-5.73Z"/>
</svg>
`,ni=e=>{let t=e.mediaIsAirplaying?_(`stop airplay`):_(`start airplay`);e.setAttribute(`aria-label`,t)},ri=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_IS_AIRPLAYING,i.MEDIA_AIRPLAY_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),ni(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_IS_AIRPLAYING&&ni(this)}get mediaIsAirplaying(){return C(this,i.MEDIA_IS_AIRPLAYING)}set mediaIsAirplaying(e){w(this,i.MEDIA_IS_AIRPLAYING,e)}get mediaAirplayUnavailable(){return T(this,i.MEDIA_AIRPLAY_UNAVAILABLE)}set mediaAirplayUnavailable(e){E(this,i.MEDIA_AIRPLAY_UNAVAILABLE,e)}handleClick(){let t=new v.CustomEvent(e.MEDIA_AIRPLAY_REQUEST,{composed:!0,bubbles:!0});this.dispatchEvent(t)}};ri.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${i.MEDIA_IS_AIRPLAYING}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      
      :host(:not([${i.MEDIA_IS_AIRPLAYING}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${i.MEDIA_IS_AIRPLAYING}]) slot[name=tooltip-enter],
      :host(:not([${i.MEDIA_IS_AIRPLAYING}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${ti}</slot>
      <slot name="exit">${ti}</slot>
    </slot>
  `},ri.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${_(`start airplay`)}</slot>
    <slot name="tooltip-exit">${_(`stop airplay`)}</slot>
  `},v.customElements.get(`media-airplay-button`)||v.customElements.define(`media-airplay-button`,ri);var ii=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M22.83 5.68a2.58 2.58 0 0 0-2.3-2.5c-3.62-.24-11.44-.24-15.06 0a2.58 2.58 0 0 0-2.3 2.5c-.23 4.21-.23 8.43 0 12.64a2.58 2.58 0 0 0 2.3 2.5c3.62.24 11.44.24 15.06 0a2.58 2.58 0 0 0 2.3-2.5c.23-4.21.23-8.43 0-12.64Zm-11.39 9.45a3.07 3.07 0 0 1-1.91.57 3.06 3.06 0 0 1-2.34-1 3.75 3.75 0 0 1-.92-2.67 3.92 3.92 0 0 1 .92-2.77 3.18 3.18 0 0 1 2.43-1 2.94 2.94 0 0 1 2.13.78c.364.359.62.813.74 1.31l-1.43.35a1.49 1.49 0 0 0-1.51-1.17 1.61 1.61 0 0 0-1.29.58 2.79 2.79 0 0 0-.5 1.89 3 3 0 0 0 .49 1.93 1.61 1.61 0 0 0 1.27.58 1.48 1.48 0 0 0 1-.37 2.1 2.1 0 0 0 .59-1.14l1.4.44a3.23 3.23 0 0 1-1.07 1.69Zm7.22 0a3.07 3.07 0 0 1-1.91.57 3.06 3.06 0 0 1-2.34-1 3.75 3.75 0 0 1-.92-2.67 3.88 3.88 0 0 1 .93-2.77 3.14 3.14 0 0 1 2.42-1 3 3 0 0 1 2.16.82 2.8 2.8 0 0 1 .73 1.31l-1.43.35a1.49 1.49 0 0 0-1.51-1.21 1.61 1.61 0 0 0-1.29.58A2.79 2.79 0 0 0 15 12a3 3 0 0 0 .49 1.93 1.61 1.61 0 0 0 1.27.58 1.44 1.44 0 0 0 1-.37 2.1 2.1 0 0 0 .6-1.15l1.4.44a3.17 3.17 0 0 1-1.1 1.7Z"/>
</svg>`,ai=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M17.73 14.09a1.4 1.4 0 0 1-1 .37 1.579 1.579 0 0 1-1.27-.58A3 3 0 0 1 15 12a2.8 2.8 0 0 1 .5-1.85 1.63 1.63 0 0 1 1.29-.57 1.47 1.47 0 0 1 1.51 1.2l1.43-.34A2.89 2.89 0 0 0 19 9.07a3 3 0 0 0-2.14-.78 3.14 3.14 0 0 0-2.42 1 3.91 3.91 0 0 0-.93 2.78 3.74 3.74 0 0 0 .92 2.66 3.07 3.07 0 0 0 2.34 1 3.07 3.07 0 0 0 1.91-.57 3.17 3.17 0 0 0 1.07-1.74l-1.4-.45c-.083.43-.3.822-.62 1.12Zm-7.22 0a1.43 1.43 0 0 1-1 .37 1.58 1.58 0 0 1-1.27-.58A3 3 0 0 1 7.76 12a2.8 2.8 0 0 1 .5-1.85 1.63 1.63 0 0 1 1.29-.57 1.47 1.47 0 0 1 1.51 1.2l1.43-.34a2.81 2.81 0 0 0-.74-1.32 2.94 2.94 0 0 0-2.13-.78 3.18 3.18 0 0 0-2.43 1 4 4 0 0 0-.92 2.78 3.74 3.74 0 0 0 .92 2.66 3.07 3.07 0 0 0 2.34 1 3.07 3.07 0 0 0 1.91-.57 3.23 3.23 0 0 0 1.07-1.74l-1.4-.45a2.06 2.06 0 0 1-.6 1.07Zm12.32-8.41a2.59 2.59 0 0 0-2.3-2.51C18.72 3.05 15.86 3 13 3c-2.86 0-5.72.05-7.53.17a2.59 2.59 0 0 0-2.3 2.51c-.23 4.207-.23 8.423 0 12.63a2.57 2.57 0 0 0 2.3 2.5c1.81.13 4.67.19 7.53.19 2.86 0 5.72-.06 7.53-.19a2.57 2.57 0 0 0 2.3-2.5c.23-4.207.23-8.423 0-12.63Zm-1.49 12.53a1.11 1.11 0 0 1-.91 1.11c-1.67.11-4.45.18-7.43.18-2.98 0-5.76-.07-7.43-.18a1.11 1.11 0 0 1-.91-1.11c-.21-4.14-.21-8.29 0-12.43a1.11 1.11 0 0 1 .91-1.11C7.24 4.56 10 4.49 13 4.49s5.76.07 7.43.18a1.11 1.11 0 0 1 .91 1.11c.21 4.14.21 8.29 0 12.43Z"/>
</svg>`,oi=e=>{e.setAttribute(`aria-checked`,xn(e).toString())},si=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_SUBTITLES_LIST,i.MEDIA_SUBTITLES_SHOWING]}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`switch`),this.setAttribute(`aria-label`,_(`closed captions`)),oi(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_SUBTITLES_SHOWING&&oi(this)}get mediaSubtitlesList(){return ci(this,i.MEDIA_SUBTITLES_LIST)}set mediaSubtitlesList(e){li(this,i.MEDIA_SUBTITLES_LIST,e)}get mediaSubtitlesShowing(){return ci(this,i.MEDIA_SUBTITLES_SHOWING)}set mediaSubtitlesShowing(e){li(this,i.MEDIA_SUBTITLES_SHOWING,e)}handleClick(){this.dispatchEvent(new v.CustomEvent(e.MEDIA_TOGGLE_SUBTITLES_REQUEST,{composed:!0,bubbles:!0}))}};si.getSlotTemplateHTML=function(e){return`
    <style>
      :host([aria-checked="true"]) slot[name=off] {
        display: none !important;
      }

      
      :host(:not([aria-checked="true"])) slot[name=on] {
        display: none !important;
      }

      :host([aria-checked="true"]) slot[name=tooltip-enable],
      :host(:not([aria-checked="true"])) slot[name=tooltip-disable] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="on">${ii}</slot>
      <slot name="off">${ai}</slot>
    </slot>
  `},si.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enable">${_(`Enable captions`)}</slot>
    <slot name="tooltip-disable">${_(`Disable captions`)}</slot>
  `};var ci=(e,t)=>{let n=e.getAttribute(t);return n?pn(n):[]},li=(e,t,n)=>{if(!n?.length){e.removeAttribute(t);return}let r=gn(n);e.getAttribute(t)!==r&&e.setAttribute(t,r)};v.customElements.get(`media-captions-button`)||v.customElements.define(`media-captions-button`,si);var ui=`<svg aria-hidden="true" viewBox="0 0 24 24"><g><path class="cast_caf_icon_arch0" d="M1,18 L1,21 L4,21 C4,19.3 2.66,18 1,18 L1,18 Z"/><path class="cast_caf_icon_arch1" d="M1,14 L1,16 C3.76,16 6,18.2 6,21 L8,21 C8,17.13 4.87,14 1,14 L1,14 Z"/><path class="cast_caf_icon_arch2" d="M1,10 L1,12 C5.97,12 10,16.0 10,21 L12,21 C12,14.92 7.07,10 1,10 L1,10 Z"/><path class="cast_caf_icon_box" d="M21,3 L3,3 C1.9,3 1,3.9 1,5 L1,8 L3,8 L3,5 L21,5 L21,19 L14,19 L14,21 L21,21 C22.1,21 23,20.1 23,19 L23,5 C23,3.9 22.1,3 21,3 L21,3 Z"/></g></svg>`,di=`<svg aria-hidden="true" viewBox="0 0 24 24"><g><path class="cast_caf_icon_arch0" d="M1,18 L1,21 L4,21 C4,19.3 2.66,18 1,18 L1,18 Z"/><path class="cast_caf_icon_arch1" d="M1,14 L1,16 C3.76,16 6,18.2 6,21 L8,21 C8,17.13 4.87,14 1,14 L1,14 Z"/><path class="cast_caf_icon_arch2" d="M1,10 L1,12 C5.97,12 10,16.0 10,21 L12,21 C12,14.92 7.07,10 1,10 L1,10 Z"/><path class="cast_caf_icon_box" d="M21,3 L3,3 C1.9,3 1,3.9 1,5 L1,8 L3,8 L3,5 L21,5 L21,19 L14,19 L14,21 L21,21 C22.1,21 23,20.1 23,19 L23,5 C23,3.9 22.1,3 21,3 L21,3 Z"/><path class="cast_caf_icon_boxfill" d="M5,7 L5,8.63 C8,8.6 13.37,14 13.37,17 L19,17 L19,7 Z"/></g></svg>`,fi=e=>{let t=e.mediaIsCasting?_(`stop casting`):_(`start casting`);e.setAttribute(`aria-label`,t)},pi=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_IS_CASTING,i.MEDIA_CAST_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),fi(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_IS_CASTING&&fi(this)}get mediaIsCasting(){return C(this,i.MEDIA_IS_CASTING)}set mediaIsCasting(e){w(this,i.MEDIA_IS_CASTING,e)}get mediaCastUnavailable(){return T(this,i.MEDIA_CAST_UNAVAILABLE)}set mediaCastUnavailable(e){E(this,i.MEDIA_CAST_UNAVAILABLE,e)}handleClick(){let t=this.mediaIsCasting?e.MEDIA_EXIT_CAST_REQUEST:e.MEDIA_ENTER_CAST_REQUEST;this.dispatchEvent(new v.CustomEvent(t,{composed:!0,bubbles:!0}))}};pi.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${i.MEDIA_IS_CASTING}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      
      :host(:not([${i.MEDIA_IS_CASTING}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${i.MEDIA_IS_CASTING}]) slot[name=tooltip-enter],
      :host(:not([${i.MEDIA_IS_CASTING}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${ui}</slot>
      <slot name="exit">${di}</slot>
    </slot>
  `},pi.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${_(`Start casting`)}</slot>
    <slot name="tooltip-exit">${_(`Stop casting`)}</slot>
  `},v.customElements.get(`media-cast-button`)||v.customElements.define(`media-cast-button`,pi);var mi=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},U=(e,t,n)=>(mi(e,t,`read from private field`),n?n.call(e):t.get(e)),W=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},hi=(e,t,n,r)=>(mi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),G=(e,t,n)=>(mi(e,t,`access private method`),n),gi,_i,vi,yi,K,bi,xi,Si,Ci,wi,Ti,Ei,Di,Oi,ki,Ai,ji,Mi,Ni,Pi,Fi,Ii,Li,Ri,zi,Bi=class extends v.HTMLElement{constructor(){if(super(),W(this,wi),W(this,Ei),W(this,Oi),W(this,Ai),W(this,Mi),W(this,Pi),W(this,Ii),W(this,Ri),W(this,gi,void 0),W(this,_i,void 0),W(this,vi,void 0),W(this,yi,void 0),W(this,K,{}),W(this,bi,[]),W(this,xi,()=>{if(this.range.matches(`:focus-visible`)){let{style:e}=b(this.shadowRoot,`:host`);e.setProperty(`--_focus-visible-box-shadow`,`var(--_focus-box-shadow)`)}}),W(this,Si,()=>{let{style:e}=b(this.shadowRoot,`:host`);e.removeProperty(`--_focus-visible-box-shadow`)}),W(this,Ci,()=>{let e=this.shadowRoot.querySelector(`#segments-clipping`);e&&e.parentNode.append(e)}),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes),t=this.constructor.getTemplateHTML(e);this.shadowRoot.setHTMLUnsafe?this.shadowRoot.setHTMLUnsafe(t):this.shadowRoot.innerHTML=t}this.container=this.shadowRoot.querySelector(`#container`),hi(this,vi,this.shadowRoot.querySelector(`#startpoint`)),hi(this,yi,this.shadowRoot.querySelector(`#endpoint`)),this.range=this.shadowRoot.querySelector(`#range`),this.appearance=this.shadowRoot.querySelector(`#appearance`)}static get observedAttributes(){return[`disabled`,`aria-disabled`,t.MEDIA_CONTROLLER]}attributeChangedCallback(e,n,r){var i,a,o,s;e===t.MEDIA_CONTROLLER?(n&&((a=(i=U(this,gi))?.unassociateElement)==null||a.call(i,this),hi(this,gi,null)),r&&this.isConnected&&(hi(this,gi,this.getRootNode()?.getElementById(r)),(s=(o=U(this,gi))?.associateElement)==null||s.call(o,this))):(e===`disabled`||e===`aria-disabled`&&n!==r)&&(r==null?(this.range.removeAttribute(e),G(this,Ei,Di).call(this)):(this.range.setAttribute(e,r),G(this,Oi,ki).call(this)))}connectedCallback(){var e,n;let{style:r}=b(this.shadowRoot,`:host`);r.setProperty(`display`,`var(--media-control-display, var(--${this.localName}-display, inline-flex))`),U(this,K).pointer=b(this.shadowRoot,`#pointer`),U(this,K).progress=b(this.shadowRoot,`#progress`),U(this,K).thumb=b(this.shadowRoot,`#thumb, ::slotted([slot="thumb"])`),U(this,K).activeSegment=b(this.shadowRoot,`#segments-clipping rect:nth-child(0)`);let i=this.getAttribute(t.MEDIA_CONTROLLER);i&&(hi(this,gi,this.getRootNode()?.getElementById(i)),(n=(e=U(this,gi))?.associateElement)==null||n.call(e,this)),this.updateBar(),this.shadowRoot.addEventListener(`focusin`,U(this,xi)),this.shadowRoot.addEventListener(`focusout`,U(this,Si)),G(this,Ei,Di).call(this),Te(this.container,U(this,Ci))}disconnectedCallback(){var e,t;G(this,Oi,ki).call(this),(t=(e=U(this,gi))?.unassociateElement)==null||t.call(e,this),hi(this,gi,null),this.shadowRoot.removeEventListener(`focusin`,U(this,xi)),this.shadowRoot.removeEventListener(`focusout`,U(this,Si)),Ee(this.container,U(this,Ci))}updatePointerBar(e){var t;(t=U(this,K).pointer)==null||t.style.setProperty(`width`,`${this.getPointerRatio(e)*100}%`)}updateBar(){var e,t;let n=this.range.valueAsNumber*100;(e=U(this,K).progress)==null||e.style.setProperty(`width`,`${n}%`),(t=U(this,K).thumb)==null||t.style.setProperty(`left`,`${n}%`)}updateSegments(e){let t=this.shadowRoot.querySelector(`#segments-clipping`);if(t.textContent=``,this.container.classList.toggle(`segments`,!!e?.length),!e?.length)return;let n=[...new Set([+this.range.min,...e.flatMap(e=>[e.start,e.end]),+this.range.max])];hi(this,bi,[...n]);let r=n.pop();for(let[e,i]of n.entries()){let[a,o]=[e===0,e===n.length-1],s=a?`calc(var(--segments-gap) / -1)`:`${i*100}%`,c=`calc(${((o?r:n[e+1])-i)*100}%${a||o?``:` - var(--segments-gap)`})`,l=y.createElementNS(`http://www.w3.org/2000/svg`,`rect`),u=Be(this.shadowRoot,`#segments-clipping rect:nth-child(${e+1})`);u.style.setProperty(`x`,s),u.style.setProperty(`width`,c),t.append(l)}}getPointerRatio(e){return Re(e.clientX,e.clientY,U(this,vi).getBoundingClientRect(),U(this,yi).getBoundingClientRect())}get dragging(){return this.hasAttribute(`dragging`)}handleEvent(e){switch(e.type){case`pointermove`:G(this,Ri,zi).call(this,e);break;case`input`:this.updateBar();break;case`pointerenter`:G(this,Mi,Ni).call(this,e);break;case`pointerdown`:G(this,Ai,ji).call(this,e);break;case`pointerup`:G(this,Pi,Fi).call(this);break;case`pointerleave`:G(this,Ii,Li).call(this)}}get keysUsed(){return[`ArrowUp`,`ArrowRight`,`ArrowDown`,`ArrowLeft`]}};gi=new WeakMap,_i=new WeakMap,vi=new WeakMap,yi=new WeakMap,K=new WeakMap,bi=new WeakMap,xi=new WeakMap,Si=new WeakMap,Ci=new WeakMap,wi=new WeakSet,Ti=function(e){let t=U(this,K).activeSegment;if(!t)return;let n=this.getPointerRatio(e),r=`#segments-clipping rect:nth-child(${U(this,bi).findIndex((e,t,r)=>{let i=r[t+1];return i!=null&&n>=e&&n<=i})+1})`;t.selectorText==r&&t.style.transform||(t.selectorText=r,t.style.setProperty(`transform`,`var(--media-range-segment-hover-transform, scaleY(2))`))},Ei=new WeakSet,Di=function(){!this.hasAttribute(`disabled`)&&this.isConnected&&(this.addEventListener(`input`,this),this.addEventListener(`pointerdown`,this),this.addEventListener(`pointerenter`,this))},Oi=new WeakSet,ki=function(){var e,t;this.removeEventListener(`input`,this),this.removeEventListener(`pointerdown`,this),this.removeEventListener(`pointerenter`,this),this.removeEventListener(`pointerleave`,this),(e=v.window)==null||e.removeEventListener(`pointerup`,this),(t=v.window)==null||t.removeEventListener(`pointermove`,this)},Ai=new WeakSet,ji=function(e){var t;hi(this,_i,e.composedPath().includes(this.range)),(t=v.window)==null||t.addEventListener(`pointerup`,this,{once:!0})},Mi=new WeakSet,Ni=function(e){var t;e.pointerType!==`mouse`&&G(this,Ai,ji).call(this,e),this.addEventListener(`pointerleave`,this,{once:!0}),(t=v.window)==null||t.addEventListener(`pointermove`,this)},Pi=new WeakSet,Fi=function(){var e;(e=v.window)==null||e.removeEventListener(`pointerup`,this),this.toggleAttribute(`dragging`,!1),this.range.disabled=this.hasAttribute(`disabled`)},Ii=new WeakSet,Li=function(){var e,t;this.removeEventListener(`pointerleave`,this),(e=v.window)==null||e.removeEventListener(`pointermove`,this),this.toggleAttribute(`dragging`,!1),this.range.disabled=this.hasAttribute(`disabled`),(t=U(this,K).activeSegment)==null||t.style.removeProperty(`transform`)},Ri=new WeakSet,zi=function(e){(e.pointerType!==`pen`||e.buttons!==0)&&(this.toggleAttribute(`dragging`,e.buttons===1||e.pointerType!==`mouse`),this.updatePointerBar(e),G(this,wi,Ti).call(this,e),this.dragging&&(e.pointerType!==`mouse`||!U(this,_i))&&(this.range.disabled=!0,this.range.valueAsNumber=this.getPointerRatio(e),this.range.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0}))))},Bi.shadowRootOptions={mode:`open`},Bi.getTemplateHTML=function(e){return`
    <style>
      :host {
        --_focus-box-shadow: var(--media-focus-box-shadow, inset 0 0 0 2px rgb(27 127 204 / .9));
        --_media-range-padding: var(--media-range-padding, var(--media-control-padding, 10px));

        box-shadow: var(--_focus-visible-box-shadow, none);
        background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        height: calc(var(--media-control-height, 24px) + 2 * var(--_media-range-padding));
        display: inline-flex;
        align-items: center;
        
        vertical-align: middle;
        box-sizing: border-box;
        position: relative;
        width: 100px;
        transition: background .15s linear;
        cursor: var(--media-cursor, pointer);
        pointer-events: auto;
        touch-action: none; 
      }

      
      input[type=range]:focus {
        outline: 0;
      }
      input[type=range]:focus::-webkit-slider-runnable-track {
        outline: 0;
      }

      :host(:hover) {
        background: var(--media-control-hover-background, rgb(50 50 70 / .7));
      }

      #leftgap {
        padding-left: var(--media-range-padding-left, var(--_media-range-padding));
      }

      #rightgap {
        padding-right: var(--media-range-padding-right, var(--_media-range-padding));
      }

      #startpoint,
      #endpoint {
        position: absolute;
      }

      #endpoint {
        right: 0;
      }

      #container {
        
        width: var(--media-range-track-width, 100%);
        transform: translate(var(--media-range-track-translate-x, 0px), var(--media-range-track-translate-y, 0px));
        position: relative;
        height: 100%;
        display: flex;
        align-items: center;
        min-width: 40px;
      }

      #range {
        
        display: var(--media-time-range-hover-display, block);
        bottom: var(--media-time-range-hover-bottom, 0);
        height: var(--media-time-range-hover-height, max(100% , 25px));
        width: 100%;
        position: absolute;
        cursor: var(--media-cursor, pointer);

        -webkit-appearance: none; 
        -webkit-tap-highlight-color: transparent;
        background: transparent; 
        margin: 0;
        z-index: 1;
      }

      @media (hover: hover) {
        #range {
          bottom: var(--media-time-range-hover-bottom, 0);
          height: var(--media-time-range-hover-height, max(100%, 20px));
        }
      }

      
      
      #range::-webkit-slider-thumb {
        -webkit-appearance: none;
        background: transparent;
        width: .1px;
        height: .1px;
      }

      
      #range::-moz-range-thumb {
        background: transparent;
        border: transparent;
        width: .1px;
        height: .1px;
      }

      #appearance {
        height: var(--media-range-track-height, 4px);
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 100%;
        position: absolute;
        
        will-change: transform;
      }

      #track {
        background: var(--media-range-track-background, rgb(255 255 255 / .2));
        border-radius: var(--media-range-track-border-radius, 1px);
        border: var(--media-range-track-border, none);
        outline: var(--media-range-track-outline);
        outline-offset: var(--media-range-track-outline-offset);
        backdrop-filter: var(--media-range-track-backdrop-filter);
        -webkit-backdrop-filter: var(--media-range-track-backdrop-filter);
        box-shadow: var(--media-range-track-box-shadow, none);
        position: absolute;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }

      #progress,
      #pointer {
        position: absolute;
        height: 100%;
        will-change: width;
      }

      #progress {
        background: var(--media-range-bar-color, var(--media-primary-color, rgb(238 238 238)));
        transition: var(--media-range-track-transition);
      }

      #pointer {
        background: var(--media-range-track-pointer-background);
        border-right: var(--media-range-track-pointer-border-right);
        transition: visibility .25s, opacity .25s;
        visibility: hidden;
        opacity: 0;
      }

      @media (hover: hover) {
        :host(:hover) #pointer {
          transition: visibility .5s, opacity .5s;
          visibility: visible;
          opacity: 1;
        }
      }

      #thumb,
      ::slotted([slot=thumb]) {
        width: var(--media-range-thumb-width, 10px);
        height: var(--media-range-thumb-height, 10px);
        transition: var(--media-range-thumb-transition);
        transform: var(--media-range-thumb-transform, none);
        opacity: var(--media-range-thumb-opacity, 1);
        translate: -50%;
        position: absolute;
        left: 0;
        cursor: var(--media-cursor, pointer);
      }

      #thumb {
        border-radius: var(--media-range-thumb-border-radius, 10px);
        background: var(--media-range-thumb-background, var(--media-primary-color, rgb(238 238 238)));
        box-shadow: var(--media-range-thumb-box-shadow, 1px 1px 1px transparent);
        border: var(--media-range-thumb-border, none);
      }

      :host([disabled]) #thumb {
        background-color: #777;
      }

      .segments #appearance {
        height: var(--media-range-segment-hover-height, 7px);
      }

      #track {
        clip-path: url(#segments-clipping);
      }

      #segments {
        --segments-gap: var(--media-range-segments-gap, 2px);
        position: absolute;
        width: 100%;
        height: 100%;
      }

      #segments-clipping {
        transform: translateX(calc(var(--segments-gap) / 2));
      }

      #segments-clipping:empty {
        display: none;
      }

      #segments-clipping rect {
        height: var(--media-range-track-height, 4px);
        y: calc((var(--media-range-segment-hover-height, 7px) - var(--media-range-track-height, 4px)) / 2);
        transition: var(--media-range-segment-transition, transform .1s ease-in-out);
        transform: var(--media-range-segment-transform, scaleY(1));
        transform-origin: center;
      }

      /* Visible label for accessibility - positioned off-screen but technically visible (Firefox requires visible labels) */
      #range-label {
        position: absolute;
        left: -10000px;
        background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        pointer-events: none;
      }
    </style>
    <div id="leftgap"></div>
    <div id="container">
      <div id="startpoint"></div>
      <div id="endpoint"></div>
      <div id="appearance">
        <div id="track" part="track">
          <div id="pointer"></div>
          <div id="progress" part="progress"></div>
        </div>
        <slot name="thumb">
          <div id="thumb" part="thumb"></div>
        </slot>
        <svg id="segments" aria-hidden="true"><clipPath id="segments-clipping"></clipPath></svg>
      </div>
        <input id="range" type="range" min="0" max="1" step="any" value="0">
        <label for="range" id="range-label"></label>

      ${this.getContainerTemplateHTML(e)}
    </div>
    <div id="rightgap"></div>
  `},Bi.getContainerTemplateHTML=function(e){return``},v.customElements.get(`media-chrome-range`)||v.customElements.define(`media-chrome-range`,Bi);var Vi=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Hi=(e,t,n)=>(Vi(e,t,`read from private field`),n?n.call(e):t.get(e)),Ui=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Wi=(e,t,n,r)=>(Vi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Gi,Ki=class extends v.HTMLElement{constructor(){if(super(),Ui(this,Gi,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[t.MEDIA_CONTROLLER]}attributeChangedCallback(e,n,r){var i,a,o,s;e===t.MEDIA_CONTROLLER&&(n&&((a=(i=Hi(this,Gi))?.unassociateElement)==null||a.call(i,this),Wi(this,Gi,null)),r&&this.isConnected&&(Wi(this,Gi,this.getRootNode()?.getElementById(r)),(s=(o=Hi(this,Gi))?.associateElement)==null||s.call(o,this)))}connectedCallback(){var e,n;let r=this.getAttribute(t.MEDIA_CONTROLLER);r&&(Wi(this,Gi,this.getRootNode()?.getElementById(r)),(n=(e=Hi(this,Gi))?.associateElement)==null||n.call(e,this))}disconnectedCallback(){var e,t;(t=(e=Hi(this,Gi))?.unassociateElement)==null||t.call(e,this),Wi(this,Gi,null)}};Gi=new WeakMap,Ki.shadowRootOptions={mode:`open`},Ki.getTemplateHTML=function(e){return`
    <style>
      :host {
        
        box-sizing: border-box;
        display: var(--media-control-display, var(--media-control-bar-display, inline-flex));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        --media-loading-indicator-icon-height: 44px;
      }

      ::slotted(media-time-range),
      ::slotted(media-volume-range) {
        min-height: 100%;
      }

      ::slotted(media-time-range),
      ::slotted(media-clip-selector) {
        flex-grow: 1;
      }

      ::slotted([role="menu"]) {
        position: absolute;
      }
    </style>

    <slot></slot>
  `},v.customElements.get(`media-control-bar`)||v.customElements.define(`media-control-bar`,Ki);var qi=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Ji=(e,t,n)=>(qi(e,t,`read from private field`),n?n.call(e):t.get(e)),Yi=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Xi=(e,t,n,r)=>(qi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Zi,Qi=class extends v.HTMLElement{constructor(){if(super(),Yi(this,Zi,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[t.MEDIA_CONTROLLER]}attributeChangedCallback(e,n,r){var i,a,o,s;e===t.MEDIA_CONTROLLER&&(n&&((a=(i=Ji(this,Zi))?.unassociateElement)==null||a.call(i,this),Xi(this,Zi,null)),r&&this.isConnected&&(Xi(this,Zi,this.getRootNode()?.getElementById(r)),(s=(o=Ji(this,Zi))?.associateElement)==null||s.call(o,this)))}connectedCallback(){var e,n;let{style:r}=b(this.shadowRoot,`:host`);r.setProperty(`display`,`var(--media-control-display, var(--${this.localName}-display, inline-flex))`);let i=this.getAttribute(t.MEDIA_CONTROLLER);i&&(Xi(this,Zi,this.getRootNode()?.getElementById(i)),(n=(e=Ji(this,Zi))?.associateElement)==null||n.call(e,this))}disconnectedCallback(){var e,t;(t=(e=Ji(this,Zi))?.unassociateElement)==null||t.call(e,this),Xi(this,Zi,null)}};Zi=new WeakMap,Qi.shadowRootOptions={mode:`open`},Qi.getTemplateHTML=function(e,t={}){return`
    <style>
      :host {
        font: var(--media-font,
          var(--media-font-weight, normal)
          var(--media-font-size, 14px) /
          var(--media-text-content-height, var(--media-control-height, 24px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        background: var(--media-text-background, var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7))));
        padding: var(--media-control-padding, 10px);
        display: inline-flex;
        justify-content: center;
        align-items: center;
        vertical-align: middle;
        box-sizing: border-box;
        text-align: center;
        pointer-events: auto;
      }

      
      :host(:focus-visible) {
        box-shadow: var(--media-focus-box-shadow, inset 0 0 0 2px rgb(27 127 204 / .9));
        outline: 0;
      }

      
      :host(:where(:focus)) {
        box-shadow: none;
        outline: 0;
      }
    </style>

    ${this.getSlotTemplateHTML(e,t)}
  `},Qi.getSlotTemplateHTML=function(e,t){return`
    <slot></slot>
  `},v.customElements.get(`media-text-display`)||v.customElements.define(`media-text-display`,Qi);var $i=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},ea=(e,t,n)=>($i(e,t,`read from private field`),n?n.call(e):t.get(e)),ta=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},na=(e,t,n,r)=>($i(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ra,ia=class extends Qi{constructor(){super(),ta(this,ra,void 0),na(this,ra,this.shadowRoot.querySelector(`slot`)),ea(this,ra).textContent=pe(this.mediaDuration??0)}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_DURATION]}attributeChangedCallback(e,t,n){e===i.MEDIA_DURATION&&(ea(this,ra).textContent=pe(+n)),super.attributeChangedCallback(e,t,n)}get mediaDuration(){return x(this,i.MEDIA_DURATION)}set mediaDuration(e){S(this,i.MEDIA_DURATION,e)}};ra=new WeakMap,ia.getSlotTemplateHTML=function(e,t){return`
    <slot>${pe(t.mediaDuration)}</slot>
  `},v.customElements.get(`media-duration-display`)||v.customElements.define(`media-duration-display`,ia);var aa={2:_(`Network Error`),3:_(`Decode Error`),4:_(`Source Not Supported`),5:_(`Encryption Error`)},oa={2:_(`A network error caused the media download to fail.`),3:_(`A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.`),4:_(`An unsupported error occurred. The server or network failed, or your browser does not support this format.`),5:_(`The media is encrypted and there are no keys to decrypt it.`)},sa=e=>e.code===1?null:{title:aa[e.code]??`Error ${e.code}`,message:oa[e.code]??e.message},ca=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},la=(e,t,n)=>(ca(e,t,`read from private field`),n?n.call(e):t.get(e)),ua=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},da=(e,t,n,r)=>(ca(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),fa;function pa(e){return e.code&&sa(e)!==null}function ma(e){let{title:t,message:n}=sa(e)??{},r=re(e.code),i=``;return t&&(i+=`<slot name="error-${r}-title"><h3>${re(t)}</h3></slot>`),n&&(i+=`<slot name="error-${r}-message"><p>${re(n)}</p></slot>`),i}var ha=[i.MEDIA_ERROR_CODE,i.MEDIA_ERROR_MESSAGE],ga=class extends Ht{constructor(){super(...arguments),ua(this,fa,null)}static get observedAttributes(){return[...super.observedAttributes,...ha]}formatErrorMessage(e){return this.constructor.formatErrorMessage(e)}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),!ha.includes(e))return;let r=this.mediaError??{code:this.mediaErrorCode,message:this.mediaErrorMessage};if(this.open=pa(r),this.open&&(this.shadowRoot.querySelector(`slot`).name=`error-${this.mediaErrorCode}`,this.shadowRoot.querySelector(`#content`).innerHTML=this.formatErrorMessage(r),!this.hasAttribute(`aria-label`))){let{title:e}=sa(r);e&&this.setAttribute(`aria-label`,e)}}get mediaError(){return la(this,fa)}set mediaError(e){da(this,fa,e)}get mediaErrorCode(){return x(this,`mediaerrorcode`)}set mediaErrorCode(e){S(this,`mediaerrorcode`,e)}get mediaErrorMessage(){return T(this,`mediaerrormessage`)}set mediaErrorMessage(e){E(this,`mediaerrormessage`,e)}};fa=new WeakMap,ga.getSlotTemplateHTML=function(e){let t=+e.mediaerrorcode;return`
    <style>
      :host {
        background: rgb(20 20 30 / .8);
      }

      #content {
        display: block;
        padding: 1.2em 1.5em;
      }

      h3,
      p {
        margin-block: 0 .3em;
      }
    </style>
    <slot name="error-${t}" id="content">
      ${ma({code:t,message:e.mediaerrormessage})}
    </slot>
  `},ga.formatErrorMessage=ma,v.customElements.get(`media-error-dialog`)||v.customElements.define(`media-error-dialog`,ga);var _a=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},va=(e,t,n)=>(_a(e,t,`read from private field`),n?n.call(e):t.get(e)),ya=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},ba=(e,t,n,r)=>(_a(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),xa,Sa=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M16 3v2.5h3.5V9H22V3h-6ZM4 9h2.5V5.5H10V3H4v6Zm15.5 9.5H16V21h6v-6h-2.5v3.5ZM6.5 15H4v6h6v-2.5H6.5V15Z"/>
</svg>`,Ca=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M18.5 6.5V3H16v6h6V6.5h-3.5ZM16 21h2.5v-3.5H22V15h-6v6ZM4 17.5h3.5V21H10v-6H4v2.5Zm3.5-11H4V9h6V3H7.5v3.5Z"/>
</svg>`,wa=e=>{let t=e.mediaIsFullscreen?_(`exit fullscreen mode`):_(`enter fullscreen mode`);e.setAttribute(`aria-label`,t)},Ta=class extends H{constructor(){super(...arguments),ya(this,xa,null)}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_IS_FULLSCREEN,i.MEDIA_FULLSCREEN_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),wa(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_IS_FULLSCREEN&&wa(this)}get mediaFullscreenUnavailable(){return T(this,i.MEDIA_FULLSCREEN_UNAVAILABLE)}set mediaFullscreenUnavailable(e){E(this,i.MEDIA_FULLSCREEN_UNAVAILABLE,e)}get mediaIsFullscreen(){return C(this,i.MEDIA_IS_FULLSCREEN)}set mediaIsFullscreen(e){w(this,i.MEDIA_IS_FULLSCREEN,e)}handleClick(t){ba(this,xa,t);let n=va(this,xa)instanceof PointerEvent,r=this.mediaIsFullscreen?new v.CustomEvent(e.MEDIA_EXIT_FULLSCREEN_REQUEST,{composed:!0,bubbles:!0}):new v.CustomEvent(e.MEDIA_ENTER_FULLSCREEN_REQUEST,{composed:!0,bubbles:!0,detail:n});this.dispatchEvent(r)}};xa=new WeakMap,Ta.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${i.MEDIA_IS_FULLSCREEN}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      
      :host(:not([${i.MEDIA_IS_FULLSCREEN}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${i.MEDIA_IS_FULLSCREEN}]) slot[name=tooltip-enter],
      :host(:not([${i.MEDIA_IS_FULLSCREEN}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${Sa}</slot>
      <slot name="exit">${Ca}</slot>
    </slot>
  `},Ta.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${_(`Enter fullscreen mode`)}</slot>
    <slot name="tooltip-exit">${_(`Exit fullscreen mode`)}</slot>
  `},v.customElements.get(`media-fullscreen-button`)||v.customElements.define(`media-fullscreen-button`,Ta);var{MEDIA_TIME_IS_LIVE:Ea,MEDIA_PAUSED:Da}=i,{MEDIA_SEEK_TO_LIVE_REQUEST:Oa,MEDIA_PLAY_REQUEST:ka}=e,Aa=`<svg viewBox="0 0 6 12" aria-hidden="true"><circle cx="3" cy="6" r="2"></circle></svg>`,ja=e=>{let t=e.mediaPaused||!e.mediaTimeIsLive,n=_(t?`seek to live`:`playing live`);e.setAttribute(`aria-label`,n);let r=e.shadowRoot?.querySelector(`slot[name="text"]`);r&&(r.textContent=_(`live`)),t?e.removeAttribute(`aria-disabled`):e.setAttribute(`aria-disabled`,`true`)},Ma=class extends H{static get observedAttributes(){return[...super.observedAttributes,Ea,Da]}connectedCallback(){super.connectedCallback(),ja(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),ja(this)}get mediaPaused(){return C(this,i.MEDIA_PAUSED)}set mediaPaused(e){w(this,i.MEDIA_PAUSED,e)}get mediaTimeIsLive(){return C(this,i.MEDIA_TIME_IS_LIVE)}set mediaTimeIsLive(e){w(this,i.MEDIA_TIME_IS_LIVE,e)}handleClick(){(this.mediaPaused||!this.mediaTimeIsLive)&&(this.dispatchEvent(new v.CustomEvent(Oa,{composed:!0,bubbles:!0})),this.hasAttribute(Da)&&this.dispatchEvent(new v.CustomEvent(ka,{composed:!0,bubbles:!0})))}};Ma.getSlotTemplateHTML=function(e){return`
    <style>
      :host { --media-tooltip-display: none; }
      
      slot[name=indicator] > *,
      :host ::slotted([slot=indicator]) {
        
        min-width: auto;
        fill: var(--media-live-button-icon-color, rgb(140, 140, 140));
        color: var(--media-live-button-icon-color, rgb(140, 140, 140));
      }

      :host([${Ea}]:not([${Da}])) slot[name=indicator] > *,
      :host([${Ea}]:not([${Da}])) ::slotted([slot=indicator]) {
        fill: var(--media-live-button-indicator-color, rgb(255, 0, 0));
        color: var(--media-live-button-indicator-color, rgb(255, 0, 0));
      }

      :host([${Ea}]:not([${Da}])) {
        cursor: var(--media-cursor, not-allowed);
      }

      slot[name=text]{
        text-transform: uppercase;
      }

    </style>

    <slot name="indicator">${Aa}</slot>
    
    <slot name="spacer">&nbsp;</slot><slot name="text">${_(`live`)}</slot>
  `},v.customElements.get(`media-live-button`)||v.customElements.define(`media-live-button`,Ma);var Na=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Pa=(e,t,n)=>(Na(e,t,`read from private field`),n?n.call(e):t.get(e)),Fa=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ia=(e,t,n,r)=>(Na(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),La,Ra,za={LOADING_DELAY:`loadingdelay`,NO_AUTOHIDE:`noautohide`},Ba=500,Va=`
<svg aria-hidden="true" viewBox="0 0 100 100">
  <path d="M73,50c0-12.7-10.3-23-23-23S27,37.3,27,50 M30.9,50c0-10.5,8.5-19.1,19.1-19.1S69.1,39.5,69.1,50">
    <animateTransform
       attributeName="transform"
       attributeType="XML"
       type="rotate"
       dur="1s"
       from="0 50 50"
       to="360 50 50"
       repeatCount="indefinite" />
  </path>
</svg>
`,Ha=class extends v.HTMLElement{constructor(){if(super(),Fa(this,La,void 0),Fa(this,Ra,Ba),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[t.MEDIA_CONTROLLER,i.MEDIA_PAUSED,i.MEDIA_LOADING,za.LOADING_DELAY]}attributeChangedCallback(e,n,r){var i,a,o,s;e===za.LOADING_DELAY&&n!==r?this.loadingDelay=Number(r):e===t.MEDIA_CONTROLLER&&(n&&((a=(i=Pa(this,La))?.unassociateElement)==null||a.call(i,this),Ia(this,La,null)),r&&this.isConnected&&(Ia(this,La,this.getRootNode()?.getElementById(r)),(s=(o=Pa(this,La))?.associateElement)==null||s.call(o,this)))}connectedCallback(){var e,n;let r=this.getAttribute(t.MEDIA_CONTROLLER);r&&(Ia(this,La,this.getRootNode()?.getElementById(r)),(n=(e=Pa(this,La))?.associateElement)==null||n.call(e,this))}disconnectedCallback(){var e,t;(t=(e=Pa(this,La))?.unassociateElement)==null||t.call(e,this),Ia(this,La,null)}get loadingDelay(){return Pa(this,Ra)}set loadingDelay(e){Ia(this,Ra,e);let{style:t}=b(this.shadowRoot,`:host`);t.setProperty(`--_loading-indicator-delay`,`var(--media-loading-indicator-transition-delay, ${e}ms)`)}get mediaPaused(){return C(this,i.MEDIA_PAUSED)}set mediaPaused(e){w(this,i.MEDIA_PAUSED,e)}get mediaLoading(){return C(this,i.MEDIA_LOADING)}set mediaLoading(e){w(this,i.MEDIA_LOADING,e)}get mediaController(){return T(this,t.MEDIA_CONTROLLER)}set mediaController(e){E(this,t.MEDIA_CONTROLLER,e)}get noAutohide(){return C(this,za.NO_AUTOHIDE)}set noAutohide(e){w(this,za.NO_AUTOHIDE,e)}};La=new WeakMap,Ra=new WeakMap,Ha.shadowRootOptions={mode:`open`},Ha.getTemplateHTML=function(e){return`
    <style>
      :host {
        display: var(--media-control-display, var(--media-loading-indicator-display, inline-block));
        vertical-align: middle;
        box-sizing: border-box;
        --_loading-indicator-delay: var(--media-loading-indicator-transition-delay, ${Ba}ms);
      }

      #status {
        color: rgba(0,0,0,0);
        width: 0px;
        height: 0px;
      }

      :host slot[name=icon] > *,
      :host ::slotted([slot=icon]) {
        opacity: var(--media-loading-indicator-opacity, 0);
        transition: opacity 0.15s;
      }

      :host([${i.MEDIA_LOADING}]:not([${i.MEDIA_PAUSED}])) slot[name=icon] > *,
      :host([${i.MEDIA_LOADING}]:not([${i.MEDIA_PAUSED}])) ::slotted([slot=icon]) {
        opacity: var(--media-loading-indicator-opacity, 1);
        transition: opacity 0.15s var(--_loading-indicator-delay);
      }

      :host #status {
        visibility: var(--media-loading-indicator-opacity, hidden);
        transition: visibility 0.15s;
      }

      :host([${i.MEDIA_LOADING}]:not([${i.MEDIA_PAUSED}])) #status {
        visibility: var(--media-loading-indicator-opacity, visible);
        transition: visibility 0.15s var(--_loading-indicator-delay);
      }

      svg, img, ::slotted(svg), ::slotted(img) {
        width: var(--media-loading-indicator-icon-width);
        height: var(--media-loading-indicator-icon-height, 100px);
        fill: var(--media-icon-color, var(--media-primary-color, rgb(238 238 238)));
        vertical-align: middle;
      }
    </style>

    <slot name="icon">${Va}</slot>
    <div id="status" role="status" aria-live="polite">${_(`media loading`)}</div>
  `},v.customElements.get(`media-loading-indicator`)||v.customElements.define(`media-loading-indicator`,Ha);var Ua=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M16.5 12A4.5 4.5 0 0 0 14 8v2.18l2.45 2.45a4.22 4.22 0 0 0 .05-.63Zm2.5 0a6.84 6.84 0 0 1-.54 2.64L20 16.15A8.8 8.8 0 0 0 21 12a9 9 0 0 0-7-8.77v2.06A7 7 0 0 1 19 12ZM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25A6.92 6.92 0 0 1 14 18.7v2.06A9 9 0 0 0 17.69 19l2 2.05L21 19.73l-9-9L4.27 3ZM12 4 9.91 6.09 12 8.18V4Z"/>
</svg>`,Wa=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4Z"/>
</svg>`,Ga=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4ZM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54Z"/>
</svg>`,Ka=e=>{let t=e.mediaVolumeLevel===`off`?_(`unmute`):_(`mute`);e.setAttribute(`aria-label`,t)},qa=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_VOLUME_LEVEL]}connectedCallback(){super.connectedCallback(),Ka(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_VOLUME_LEVEL&&Ka(this)}get mediaVolumeLevel(){return T(this,i.MEDIA_VOLUME_LEVEL)}set mediaVolumeLevel(e){E(this,i.MEDIA_VOLUME_LEVEL,e)}handleClick(){let t=this.mediaVolumeLevel===`off`?e.MEDIA_UNMUTE_REQUEST:e.MEDIA_MUTE_REQUEST;this.dispatchEvent(new v.CustomEvent(t,{composed:!0,bubbles:!0}))}};qa.getSlotTemplateHTML=function(e){return`
    <style>
      :host(:not([${i.MEDIA_VOLUME_LEVEL}])) slot[name=icon] slot:not([name=high]),
      :host([${i.MEDIA_VOLUME_LEVEL}=high]) slot[name=icon] slot:not([name=high]) {
        display: none !important;
      }

      :host([${i.MEDIA_VOLUME_LEVEL}=off]) slot[name=icon] slot:not([name=off]) {
        display: none !important;
      }

      :host([${i.MEDIA_VOLUME_LEVEL}=low]) slot[name=icon] slot:not([name=low]) {
        display: none !important;
      }

      :host([${i.MEDIA_VOLUME_LEVEL}=medium]) slot[name=icon] slot:not([name=medium]) {
        display: none !important;
      }

      :host(:not([${i.MEDIA_VOLUME_LEVEL}=off])) slot[name=tooltip-unmute],
      :host([${i.MEDIA_VOLUME_LEVEL}=off]) slot[name=tooltip-mute] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="off">${Ua}</slot>
      <slot name="low">${Wa}</slot>
      <slot name="medium">${Wa}</slot>
      <slot name="high">${Ga}</slot>
    </slot>
  `},qa.getTooltipContentHTML=function(){return`
    <slot name="tooltip-mute">${_(`Mute`)}</slot>
    <slot name="tooltip-unmute">${_(`Unmute`)}</slot>
  `},v.customElements.get(`media-mute-button`)||v.customElements.define(`media-mute-button`,qa);var Ja=`<svg aria-hidden="true" viewBox="0 0 28 24">
  <path d="M24 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h20a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1Zm-1 16H5V5h18v14Zm-3-8h-7v5h7v-5Z"/>
</svg>`,Ya=e=>{let t=e.mediaIsPip?_(`exit picture in picture mode`):_(`enter picture in picture mode`);e.setAttribute(`aria-label`,t)},Xa=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_IS_PIP,i.MEDIA_PIP_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),Ya(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_IS_PIP&&Ya(this)}get mediaPipUnavailable(){return T(this,i.MEDIA_PIP_UNAVAILABLE)}set mediaPipUnavailable(e){E(this,i.MEDIA_PIP_UNAVAILABLE,e)}get mediaIsPip(){return C(this,i.MEDIA_IS_PIP)}set mediaIsPip(e){w(this,i.MEDIA_IS_PIP,e)}handleClick(){let t=this.mediaIsPip?e.MEDIA_EXIT_PIP_REQUEST:e.MEDIA_ENTER_PIP_REQUEST;this.dispatchEvent(new v.CustomEvent(t,{composed:!0,bubbles:!0}))}};Xa.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${i.MEDIA_IS_PIP}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      :host(:not([${i.MEDIA_IS_PIP}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${i.MEDIA_IS_PIP}]) slot[name=tooltip-enter],
      :host(:not([${i.MEDIA_IS_PIP}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${Ja}</slot>
      <slot name="exit">${Ja}</slot>
    </slot>
  `},Xa.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${_(`Enter picture in picture mode`)}</slot>
    <slot name="tooltip-exit">${_(`Exit picture in picture mode`)}</slot>
  `},v.customElements.get(`media-pip-button`)||v.customElements.define(`media-pip-button`,Xa);var Za=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Qa=(e,t,n)=>(Za(e,t,`read from private field`),n?n.call(e):t.get(e)),$a=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},eo,to={RATES:`rates`},no=[1,1.2,1.5,1.7,2];function ro(e){return Math.round(e*100)/100}var io=class extends H{constructor(){super(),$a(this,eo,new un(this,to.RATES,{defaultValue:no})),this.container=this.shadowRoot.querySelector(`slot[name="icon"]`),this.container.innerHTML=`${ro(this.mediaPlaybackRate??1)}x`}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_PLAYBACK_RATE,to.RATES]}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),e===to.RATES&&(Qa(this,eo).value=n),e===i.MEDIA_PLAYBACK_RATE){let e=n?+n:NaN,t=ro(Number.isNaN(e)?1:e);this.container.innerHTML=`${t}x`,this.setAttribute(`aria-label`,_(`Playback rate {playbackRate}`,{playbackRate:t}))}}get rates(){return Qa(this,eo)}set rates(e){e?Array.isArray(e)?Qa(this,eo).value=e.join(` `):typeof e==`string`&&(Qa(this,eo).value=e):Qa(this,eo).value=``}get mediaPlaybackRate(){return x(this,i.MEDIA_PLAYBACK_RATE,1)}set mediaPlaybackRate(e){S(this,i.MEDIA_PLAYBACK_RATE,e)}handleClick(){let t=Array.from(Qa(this,eo).values(),e=>+e).sort((e,t)=>e-t),n=t.find(e=>e>this.mediaPlaybackRate)??t[0]??1,r=new v.CustomEvent(e.MEDIA_PLAYBACK_RATE_REQUEST,{composed:!0,bubbles:!0,detail:n});this.dispatchEvent(r)}};eo=new WeakMap,io.getSlotTemplateHTML=function(e){return`
    <style>
      :host {
        min-width: 5ch;
        padding: var(--media-button-padding, var(--media-control-padding, 10px 5px));
      }
    </style>
    <slot name="icon">${e.mediaplaybackrate?ro(+e.mediaplaybackrate):1}x</slot>
  `},io.getTooltipContentHTML=function(){return _(`Playback rate`)},v.customElements.get(`media-playback-rate-button`)||v.customElements.define(`media-playback-rate-button`,io);var ao=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="m6 21 15-9L6 3v18Z"/>
</svg>`,oo=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M6 20h4V4H6v16Zm8-16v16h4V4h-4Z"/>
</svg>`,so=e=>{let t=e.mediaPaused?_(`play`):_(`pause`);e.setAttribute(`aria-label`,t)},co=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_PAUSED,i.MEDIA_ENDED]}connectedCallback(){super.connectedCallback(),so(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),(e===i.MEDIA_PAUSED||e===i.MEDIA_LANG)&&so(this)}get mediaPaused(){return C(this,i.MEDIA_PAUSED)}set mediaPaused(e){w(this,i.MEDIA_PAUSED,e)}handleClick(){let t=this.mediaPaused?e.MEDIA_PLAY_REQUEST:e.MEDIA_PAUSE_REQUEST;this.dispatchEvent(new v.CustomEvent(t,{composed:!0,bubbles:!0}))}};co.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${i.MEDIA_PAUSED}]) slot[name=pause],
      :host(:not([${i.MEDIA_PAUSED}])) slot[name=play] {
        display: none !important;
      }

      :host([${i.MEDIA_PAUSED}]) slot[name=tooltip-pause],
      :host(:not([${i.MEDIA_PAUSED}])) slot[name=tooltip-play] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="play">${ao}</slot>
      <slot name="pause">${oo}</slot>
    </slot>
  `},co.getTooltipContentHTML=function(){return`
    <slot name="tooltip-play">${_(`Play`)}</slot>
    <slot name="tooltip-pause">${_(`Pause`)}</slot>
  `},v.customElements.get(`media-play-button`)||v.customElements.define(`media-play-button`,co);var lo={PLACEHOLDER_SRC:`placeholdersrc`,SRC:`src`},uo=e=>{e.style.removeProperty(`background-image`)},fo=(e,t)=>{e.style[`background-image`]=`url('${t}')`},po=class extends v.HTMLElement{static get observedAttributes(){return[lo.PLACEHOLDER_SRC,lo.SRC]}constructor(){if(super(),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}this.image=this.shadowRoot.querySelector(`#image`)}attributeChangedCallback(e,t,n){e===lo.SRC&&(n==null?this.image.removeAttribute(lo.SRC):this.image.setAttribute(lo.SRC,n)),e===lo.PLACEHOLDER_SRC&&(n==null?uo(this.image):fo(this.image,n))}get placeholderSrc(){return T(this,lo.PLACEHOLDER_SRC)}set placeholderSrc(e){E(this,lo.SRC,e)}get src(){return T(this,lo.SRC)}set src(e){E(this,lo.SRC,e)}};po.shadowRootOptions={mode:`open`},po.getTemplateHTML=function(e){return`
    <style>
      :host {
        pointer-events: none;
        display: var(--media-poster-image-display, inline-block);
        box-sizing: border-box;
      }

      img {
        max-width: 100%;
        max-height: 100%;
        min-width: 100%;
        min-height: 100%;
        background-repeat: no-repeat;
        background-position: var(--media-poster-image-background-position, var(--media-object-position, center));
        background-size: var(--media-poster-image-background-size, var(--media-object-fit, contain));
        object-fit: var(--media-object-fit, contain);
        object-position: var(--media-object-position, center);
      }
    </style>

    <img part="poster img" aria-hidden="true" id="image"/>
  `},v.customElements.get(`media-poster-image`)||v.customElements.define(`media-poster-image`,po);var mo=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},ho=(e,t,n)=>(mo(e,t,`read from private field`),n?n.call(e):t.get(e)),go=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},_o=(e,t,n,r)=>(mo(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),vo,yo=class extends Qi{constructor(){super(),go(this,vo,void 0),_o(this,vo,this.shadowRoot.querySelector(`slot`))}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_PREVIEW_CHAPTER,i.MEDIA_LANG]}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),(e===i.MEDIA_PREVIEW_CHAPTER||e===i.MEDIA_LANG)&&n!==t&&n!=null){if(ho(this,vo).textContent=n,n!==``){let e=_(`chapter: {chapterName}`,{chapterName:n});this.setAttribute(`aria-valuetext`,e)}else this.removeAttribute(`aria-valuetext`)}}get mediaPreviewChapter(){return T(this,i.MEDIA_PREVIEW_CHAPTER)}set mediaPreviewChapter(e){E(this,i.MEDIA_PREVIEW_CHAPTER,e)}};vo=new WeakMap,v.customElements.get(`media-preview-chapter-display`)||v.customElements.define(`media-preview-chapter-display`,yo);var bo=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},xo=(e,t,n)=>(bo(e,t,`read from private field`),n?n.call(e):t.get(e)),So=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Co=(e,t,n,r)=>(bo(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),wo,To=class extends v.HTMLElement{constructor(){if(super(),So(this,wo,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=De(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[t.MEDIA_CONTROLLER,i.MEDIA_PREVIEW_IMAGE,i.MEDIA_PREVIEW_COORDS]}connectedCallback(){var e,n;let r=this.getAttribute(t.MEDIA_CONTROLLER);r&&(Co(this,wo,this.getRootNode()?.getElementById(r)),(n=(e=xo(this,wo))?.associateElement)==null||n.call(e,this))}disconnectedCallback(){var e,t;(t=(e=xo(this,wo))?.unassociateElement)==null||t.call(e,this),Co(this,wo,null)}attributeChangedCallback(e,n,r){var a,o,s,c;[i.MEDIA_PREVIEW_IMAGE,i.MEDIA_PREVIEW_COORDS].includes(e)&&this.update(),e===t.MEDIA_CONTROLLER&&(n&&((o=(a=xo(this,wo))?.unassociateElement)==null||o.call(a,this),Co(this,wo,null)),r&&this.isConnected&&(Co(this,wo,this.getRootNode()?.getElementById(r)),(c=(s=xo(this,wo))?.associateElement)==null||c.call(s,this)))}get mediaPreviewImage(){return T(this,i.MEDIA_PREVIEW_IMAGE)}set mediaPreviewImage(e){E(this,i.MEDIA_PREVIEW_IMAGE,e)}get mediaPreviewCoords(){let e=this.getAttribute(i.MEDIA_PREVIEW_COORDS);if(e)return e.split(/\s+/).map(e=>+e)}set mediaPreviewCoords(e){e?this.setAttribute(i.MEDIA_PREVIEW_COORDS,e.join(` `)):this.removeAttribute(i.MEDIA_PREVIEW_COORDS)}update(){let e=this.mediaPreviewCoords,t=this.mediaPreviewImage;if(!(e&&t))return;let[n,r,i,a]=e,o=t.split(`#`)[0],s=getComputedStyle(this),{maxWidth:c,maxHeight:l,minWidth:u,minHeight:d}=s,f=s.getPropertyValue(`--media-preview-thumbnail-object-fit`).trim()||`contain`,p,m;if(f===`fill`){let e=parseInt(c)/i,t=parseInt(l)/a,n=parseInt(u)/i,r=parseInt(d)/a;p=e<1?e:Math.max(e,n),m=t<1?t:Math.max(t,r)}else{let e=Math.min(parseInt(c)/i,parseInt(l)/a),t=Math.max(parseInt(u)/i,parseInt(d)/a),n=e<1?e:t>1?t:1;p=n,m=n}let{style:h}=b(this.shadowRoot,`:host`),ee=b(this.shadowRoot,`img`).style,g=this.shadowRoot.querySelector(`img`),te=Math.min(p,m)<1?`min`:`max`;h.setProperty(`${te}-width`,`initial`,`important`),h.setProperty(`${te}-height`,`initial`,`important`),h.width=`${i*p}px`,h.height=`${a*m}px`;let ne=()=>{ee.width=`${this.imgWidth*p}px`,ee.height=`${this.imgHeight*m}px`,ee.display=`block`};g.src!==o&&(g.onload=()=>{this.imgWidth=g.naturalWidth,this.imgHeight=g.naturalHeight,ne(),g.onload=null},g.src=o,ne()),ne(),ee.transform=`translate(-${n*p}px, -${r*m}px)`}};wo=new WeakMap,To.shadowRootOptions={mode:`open`},To.getTemplateHTML=function(e){return`
    <style>
      :host {
        box-sizing: border-box;
        display: var(--media-control-display, var(--media-preview-thumbnail-display, inline-block));
        overflow: hidden;
      }

      img {
        display: none;
        position: relative;
      }
    </style>
    <img crossorigin loading="eager" decoding="async">
  `},v.customElements.get(`media-preview-thumbnail`)||v.customElements.define(`media-preview-thumbnail`,To);var Eo=To,Do=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Oo=(e,t,n)=>(Do(e,t,`read from private field`),n?n.call(e):t.get(e)),ko=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ao=(e,t,n,r)=>(Do(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),jo,Mo=class extends Qi{constructor(){super(),ko(this,jo,void 0),Ao(this,jo,this.shadowRoot.querySelector(`slot`)),Oo(this,jo).textContent=pe(0)}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_PREVIEW_TIME]}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_PREVIEW_TIME&&n!=null&&(Oo(this,jo).textContent=pe(parseFloat(n)))}get mediaPreviewTime(){return x(this,i.MEDIA_PREVIEW_TIME)}set mediaPreviewTime(e){S(this,i.MEDIA_PREVIEW_TIME,e)}};jo=new WeakMap,v.customElements.get(`media-preview-time-display`)||v.customElements.define(`media-preview-time-display`,Mo);var No={SEEK_OFFSET:`seekoffset`},Po=30,Fo=e=>`
  <svg aria-hidden="true" viewBox="0 0 20 24">
    <defs>
      <style>.text{font-size:8px;font-family:Arial-BoldMT, Arial;font-weight:700;}</style>
    </defs>
    <text class="text value" transform="translate(2.18 19.87)">${e}</text>
    <path d="M10 6V3L4.37 7 10 10.94V8a5.54 5.54 0 0 1 1.9 10.48v2.12A7.5 7.5 0 0 0 10 6Z"/>
  </svg>`,Io=(e,t)=>{e.setAttribute(`aria-label`,_(`seek back {seekOffset} seconds`,{seekOffset:t}))},Lo=0,Ro=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_CURRENT_TIME,No.SEEK_OFFSET]}connectedCallback(){super.connectedCallback(),this.seekOffset=x(this,No.SEEK_OFFSET,Po)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),Io(this,this.seekOffset),e===No.SEEK_OFFSET&&(this.seekOffset=x(this,No.SEEK_OFFSET,Po))}get seekOffset(){return x(this,No.SEEK_OFFSET,Po)}set seekOffset(e){S(this,No.SEEK_OFFSET,e),this.setAttribute(`aria-label`,_(`seek back {seekOffset} seconds`,{seekOffset:this.seekOffset})),Ae(Me(this,`icon`),this.seekOffset)}get mediaCurrentTime(){return x(this,i.MEDIA_CURRENT_TIME,Lo)}set mediaCurrentTime(e){S(this,i.MEDIA_CURRENT_TIME,e)}handleClick(){let t=Math.max(this.mediaCurrentTime-this.seekOffset,0),n=new v.CustomEvent(e.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:t});this.dispatchEvent(n)}};Ro.getSlotTemplateHTML=function(e,t){return`
    <slot name="icon">${Fo(t.seekOffset)}</slot>
  `},Ro.getTooltipContentHTML=function(){return _(`Seek backward`)},v.customElements.get(`media-seek-backward-button`)||v.customElements.define(`media-seek-backward-button`,Ro);var zo={SEEK_OFFSET:`seekoffset`},Bo=30,Vo=e=>`
  <svg aria-hidden="true" viewBox="0 0 20 24">
    <defs>
      <style>.text{font-size:8px;font-family:Arial-BoldMT, Arial;font-weight:700;}</style>
    </defs>
    <text class="text value" transform="translate(8.9 19.87)">${e}</text>
    <path d="M10 6V3l5.61 4L10 10.94V8a5.54 5.54 0 0 0-1.9 10.48v2.12A7.5 7.5 0 0 1 10 6Z"/>
  </svg>`,Ho=(e,t)=>{e.setAttribute(`aria-label`,_(`seek forward {seekOffset} seconds`,{seekOffset:t}))},Uo=0,Wo=class extends H{static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_CURRENT_TIME,zo.SEEK_OFFSET]}connectedCallback(){super.connectedCallback(),this.seekOffset=x(this,zo.SEEK_OFFSET,Bo)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),Ho(this,this.seekOffset),e===zo.SEEK_OFFSET&&(this.seekOffset=x(this,zo.SEEK_OFFSET,Bo))}get seekOffset(){return x(this,zo.SEEK_OFFSET,Bo)}set seekOffset(e){S(this,zo.SEEK_OFFSET,e),this.setAttribute(`aria-label`,_(`seek forward {seekOffset} seconds`,{seekOffset:this.seekOffset})),Ae(Me(this,`icon`),this.seekOffset)}get mediaCurrentTime(){return x(this,i.MEDIA_CURRENT_TIME,Uo)}set mediaCurrentTime(e){S(this,i.MEDIA_CURRENT_TIME,e)}handleClick(){let t=this.mediaCurrentTime+this.seekOffset,n=new v.CustomEvent(e.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:t});this.dispatchEvent(n)}};Wo.getSlotTemplateHTML=function(e,t){return`
    <slot name="icon">${Vo(t.seekOffset)}</slot>
  `},Wo.getTooltipContentHTML=function(){return _(`Seek forward`)},v.customElements.get(`media-seek-forward-button`)||v.customElements.define(`media-seek-forward-button`,Wo);var Go=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},q=(e,t,n)=>(Go(e,t,`read from private field`),n?n.call(e):t.get(e)),Ko=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},qo=(e,t,n,r)=>(Go(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Jo=(e,t,n)=>(Go(e,t,`access private method`),n),Yo,Xo,Zo,Qo,$o,es,ts,ns,rs,is,as,os={REMAINING:`remaining`,SHOW_DURATION:`showduration`,NO_TOGGLE:`notoggle`},ss=[...Object.values(os),i.MEDIA_CURRENT_TIME,i.MEDIA_DURATION,i.MEDIA_SEEKABLE],cs=[`Enter`,` `],ls=`&nbsp;/&nbsp;`,us=(e,{timesSep:t=ls}={})=>{let n=e.mediaCurrentTime??0,[,r]=e.mediaSeekable??[],i=0;Number.isFinite(e.mediaDuration)?i=e.mediaDuration:Number.isFinite(r)&&(i=r);let a=e.remaining?pe(0-(i-n)):pe(n);return e.showDuration?`${a}${t}${pe(i)}`:a},ds=e=>{let t=e.mediaCurrentTime,[,n]=e.mediaSeekable??[],r=null;if(Number.isFinite(e.mediaDuration)?r=e.mediaDuration:Number.isFinite(n)&&(r=n),t==null||r===null){e.setAttribute(`aria-description`,_(`video not loaded, unknown time.`));return}let i=e.remaining?fe(0-(r-t)):fe(t);if(!e.showDuration){e.setAttribute(`aria-description`,i);return}let a=_(`{currentTime} of {totalTime}`,{currentTime:i,totalTime:fe(r)});e.setAttribute(`aria-description`,a)},fs=e=>{e.setAttribute(`aria-label`,_(`playback time`))},ps=class extends Qi{constructor(){super(),Ko(this,Qo),Ko(this,es),Ko(this,ns),Ko(this,is),Ko(this,Yo,void 0),Ko(this,Xo,null),Ko(this,Zo,e=>{let{metaKey:t,altKey:n,key:r}=e;t||n||!cs.includes(r)?this.removeEventListener(`keyup`,q(this,Xo)):this.addEventListener(`keyup`,q(this,Xo))}),qo(this,Yo,this.shadowRoot.querySelector(`slot`)),q(this,Yo).innerHTML=`${us(this)}`}static get observedAttributes(){return[...super.observedAttributes,...ss,`disabled`]}connectedCallback(){let{style:e}=b(this.shadowRoot,`:host(:hover:not([notoggle]))`);e.setProperty(`cursor`,`var(--media-cursor, pointer)`),e.setProperty(`background`,`var(--media-control-hover-background, rgba(50 50 70 / .7))`),this.setAttribute(`aria-label`,_(`playback time`)),Jo(this,ns,rs).call(this),super.connectedCallback()}toggleTimeDisplay(){this.noToggle||(this.hasAttribute(`remaining`)?this.removeAttribute(`remaining`):this.setAttribute(`remaining`,``))}disconnectedCallback(){this.disable(),Jo(this,es,ts).call(this),super.disconnectedCallback()}attributeChangedCallback(e,t,n){fs(this),ss.includes(e)?this.update():e===`disabled`&&n!==t?n==null?Jo(this,ns,rs).call(this):Jo(this,is,as).call(this):e===os.NO_TOGGLE&&n!==t&&(this.noToggle?Jo(this,is,as).call(this):Jo(this,ns,rs).call(this)),super.attributeChangedCallback(e,t,n)}enable(){this.noToggle||(this.tabIndex=0)}disable(){this.tabIndex=-1}get remaining(){return C(this,os.REMAINING)}set remaining(e){w(this,os.REMAINING,e)}get showDuration(){return C(this,os.SHOW_DURATION)}set showDuration(e){w(this,os.SHOW_DURATION,e)}get noToggle(){return C(this,os.NO_TOGGLE)}set noToggle(e){w(this,os.NO_TOGGLE,e)}get mediaDuration(){return x(this,i.MEDIA_DURATION)}set mediaDuration(e){S(this,i.MEDIA_DURATION,e)}get mediaCurrentTime(){return x(this,i.MEDIA_CURRENT_TIME)}set mediaCurrentTime(e){S(this,i.MEDIA_CURRENT_TIME,e)}get mediaSeekable(){let e=this.getAttribute(i.MEDIA_SEEKABLE);if(e)return e.split(`:`).map(e=>+e)}set mediaSeekable(e){e==null?this.removeAttribute(i.MEDIA_SEEKABLE):this.setAttribute(i.MEDIA_SEEKABLE,e.join(`:`))}update(){let e=us(this);ds(this),e!==q(this,Yo).innerHTML&&(q(this,Yo).innerHTML=e)}};Yo=new WeakMap,Xo=new WeakMap,Zo=new WeakMap,Qo=new WeakSet,$o=function(){q(this,Xo)||(qo(this,Xo,e=>{let{key:t}=e;cs.includes(t)?this.toggleTimeDisplay():this.removeEventListener(`keyup`,q(this,Xo))}),this.addEventListener(`keydown`,q(this,Zo)),this.addEventListener(`click`,this.toggleTimeDisplay))},es=new WeakSet,ts=function(){q(this,Xo)&&(this.removeEventListener(`keyup`,q(this,Xo)),this.removeEventListener(`keydown`,q(this,Zo)),this.removeEventListener(`click`,this.toggleTimeDisplay),qo(this,Xo,null))},ns=new WeakSet,rs=function(){!this.noToggle&&!this.hasAttribute(`disabled`)&&(this.setAttribute(`role`,`button`),this.enable(),Jo(this,Qo,$o).call(this))},is=new WeakSet,as=function(){this.removeAttribute(`role`),this.disable(),Jo(this,es,ts).call(this)},ps.getSlotTemplateHTML=function(e,t){return`
    <slot>${us(t)}</slot>
  `},v.customElements.get(`media-time-display`)||v.customElements.define(`media-time-display`,ps);var ms=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},J=(e,t,n)=>(ms(e,t,`read from private field`),n?n.call(e):t.get(e)),hs=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Y=(e,t,n,r)=>(ms(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),gs=(e,t,n,r)=>({set _(r){Y(e,t,r,n)},get _(){return J(e,t,r)}}),_s,vs,ys,bs,xs,Ss,Cs,ws,Ts,Es,Ds=class{constructor(e,t,n){hs(this,_s,void 0),hs(this,vs,void 0),hs(this,ys,void 0),hs(this,bs,void 0),hs(this,xs,void 0),hs(this,Ss,void 0),hs(this,Cs,void 0),hs(this,ws,void 0),hs(this,Ts,0),hs(this,Es,(e=performance.now())=>{Y(this,Ts,requestAnimationFrame(J(this,Es))),Y(this,bs,performance.now()-J(this,ys));let t=1e3/this.fps;if(J(this,bs)>t){Y(this,ys,e-J(this,bs)%t);let n=1e3/((e-J(this,vs))/++gs(this,xs)._),r=(e-J(this,Ss))/1e3/this.duration,i=J(this,Cs)+r*this.playbackRate;i-J(this,_s).valueAsNumber>0?Y(this,ws,this.playbackRate/this.duration/n):(Y(this,ws,.995*J(this,ws)),i=J(this,_s).valueAsNumber+J(this,ws)),this.callback(i)}}),Y(this,_s,e),this.callback=t,this.fps=n}start(){J(this,Ts)===0&&(Y(this,ys,performance.now()),Y(this,vs,J(this,ys)),Y(this,xs,0),J(this,Es).call(this))}stop(){J(this,Ts)!==0&&(cancelAnimationFrame(J(this,Ts)),Y(this,Ts,0))}update({start:e,duration:t,playbackRate:n}){let r=e-J(this,_s).valueAsNumber,i=Math.abs(t-this.duration);(r>0||r<-.5/t||i>=.5)&&this.callback(e),Y(this,Cs,e),Y(this,Ss,performance.now()),this.duration=t,this.playbackRate=n}};_s=new WeakMap,vs=new WeakMap,ys=new WeakMap,bs=new WeakMap,xs=new WeakMap,Ss=new WeakMap,Cs=new WeakMap,ws=new WeakMap,Ts=new WeakMap,Es=new WeakMap;var Os=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},X=(e,t,n)=>(Os(e,t,`read from private field`),n?n.call(e):t.get(e)),Z=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Q=(e,t,n,r)=>(Os(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),$=(e,t,n)=>(Os(e,t,`access private method`),n),ks,As,js,Ms,Ns,Ps,Fs,Is,Ls,Rs,zs,Bs,Vs,Hs,Us,Ws,Gs,Ks,qs,Js,Ys,Xs,Zs,Qs,$s,ec,tc=e=>{let t=e.range,n=fe(+rc(e)),r=fe(+e.mediaSeekableEnd),i=n&&r?_(`{currentTime} of {totalTime}`,{currentTime:n,totalTime:r}):_(`video not loaded, unknown time.`);t.setAttribute(`aria-valuetext`,i)},nc=(e,t=e.mediaCurrentTime)=>{let n=Number.isFinite(e.mediaSeekableStart)?e.mediaSeekableStart:0,r=Number.isFinite(e.mediaDuration)?e.mediaDuration:e.mediaSeekableEnd;if(Number.isNaN(r))return 0;let i=(t-n)/(r-n);return Math.max(0,Math.min(i,1))},rc=(e,t=e.range.valueAsNumber)=>{let n=Number.isFinite(e.mediaSeekableStart)?e.mediaSeekableStart:0,r=Number.isFinite(e.mediaDuration)?e.mediaDuration:e.mediaSeekableEnd;return Number.isNaN(r)?0:t*(r-n)+n},ic=class extends Bi{constructor(){super(),Z(this,Bs),Z(this,Us),Z(this,Gs),Z(this,qs),Z(this,Ys),Z(this,Zs),Z(this,$s),Z(this,ks,null),Z(this,As,void 0),Z(this,js,void 0),Z(this,Ms,void 0),Z(this,Ns,void 0),Z(this,Ps,void 0),Z(this,Fs,void 0),Z(this,Is,void 0),Z(this,Ls,void 0),Z(this,Rs,void 0),Z(this,zs,()=>{$(this,Bs,Vs).call(this)?X(this,As).start():X(this,As).stop()}),Z(this,Hs,e=>{this.dragging||(g(e)&&(this.range.valueAsNumber=e),X(this,Rs)||this.updateBar())}),this.shadowRoot.querySelector(`#track`).insertAdjacentHTML(`afterbegin`,`<div id="buffered" part="buffered"></div>`),Q(this,js,this.shadowRoot.querySelectorAll(`[part~="box"]`)),Q(this,Ns,this.shadowRoot.querySelector(`[part~="preview-box"]`)),Q(this,Ps,this.shadowRoot.querySelector(`[part~="current-box"]`));let e=getComputedStyle(this);Q(this,Fs,parseInt(e.getPropertyValue(`--media-box-padding-left`))),Q(this,Is,parseInt(e.getPropertyValue(`--media-box-padding-right`))),Q(this,As,new Ds(this.range,X(this,Hs),60))}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_PAUSED,i.MEDIA_DURATION,i.MEDIA_SEEKABLE,i.MEDIA_CURRENT_TIME,i.MEDIA_PREVIEW_IMAGE,i.MEDIA_PREVIEW_TIME,i.MEDIA_PREVIEW_CHAPTER,i.MEDIA_BUFFERED,i.MEDIA_PLAYBACK_RATE,i.MEDIA_LOADING,i.MEDIA_ENDED]}connectedCallback(){var e;super.connectedCallback(),this.range.setAttribute(`aria-label`,_(`seek`)),X(this,zs).call(this),Q(this,ks,this.getRootNode()),(e=X(this,ks))==null||e.addEventListener(`transitionstart`,this)}disconnectedCallback(){var e;super.disconnectedCallback(),X(this,As).stop(),(e=X(this,ks))==null||e.removeEventListener(`transitionstart`,this),Q(this,ks,null)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),t!=n&&(e===i.MEDIA_CURRENT_TIME||e===i.MEDIA_PAUSED||e===i.MEDIA_ENDED||e===i.MEDIA_LOADING||e===i.MEDIA_DURATION||e===i.MEDIA_SEEKABLE?(X(this,As).update({start:nc(this),duration:this.mediaSeekableEnd-this.mediaSeekableStart,playbackRate:this.mediaPlaybackRate}),X(this,zs).call(this),tc(this)):e===i.MEDIA_BUFFERED&&this.updateBufferedBar(),(e===i.MEDIA_DURATION||e===i.MEDIA_SEEKABLE)&&(this.mediaChaptersCues=X(this,Ls),this.updateBar()))}get mediaChaptersCues(){return X(this,Ls)}set mediaChaptersCues(e){Q(this,Ls,e),this.updateSegments(X(this,Ls)?.map(e=>({start:nc(this,e.startTime),end:nc(this,e.endTime)})))}get mediaPaused(){return C(this,i.MEDIA_PAUSED)}set mediaPaused(e){w(this,i.MEDIA_PAUSED,e)}get mediaLoading(){return C(this,i.MEDIA_LOADING)}set mediaLoading(e){w(this,i.MEDIA_LOADING,e)}get mediaDuration(){return x(this,i.MEDIA_DURATION)}set mediaDuration(e){S(this,i.MEDIA_DURATION,e)}get mediaCurrentTime(){return x(this,i.MEDIA_CURRENT_TIME)}set mediaCurrentTime(e){S(this,i.MEDIA_CURRENT_TIME,e)}get mediaPlaybackRate(){return x(this,i.MEDIA_PLAYBACK_RATE,1)}set mediaPlaybackRate(e){S(this,i.MEDIA_PLAYBACK_RATE,e)}get mediaBuffered(){let e=this.getAttribute(i.MEDIA_BUFFERED);return e?e.split(` `).map(e=>e.split(`:`).map(e=>+e)):[]}set mediaBuffered(e){if(!e){this.removeAttribute(i.MEDIA_BUFFERED);return}let t=e.map(e=>e.join(`:`)).join(` `);this.setAttribute(i.MEDIA_BUFFERED,t)}get mediaSeekable(){let e=this.getAttribute(i.MEDIA_SEEKABLE);if(e)return e.split(`:`).map(e=>+e)}set mediaSeekable(e){e==null?this.removeAttribute(i.MEDIA_SEEKABLE):this.setAttribute(i.MEDIA_SEEKABLE,e.join(`:`))}get mediaSeekableEnd(){let[,e=this.mediaDuration]=this.mediaSeekable??[];return e}get mediaSeekableStart(){let[e=0]=this.mediaSeekable??[];return e}get mediaPreviewImage(){return T(this,i.MEDIA_PREVIEW_IMAGE)}set mediaPreviewImage(e){E(this,i.MEDIA_PREVIEW_IMAGE,e)}get mediaPreviewTime(){return x(this,i.MEDIA_PREVIEW_TIME)}set mediaPreviewTime(e){S(this,i.MEDIA_PREVIEW_TIME,e)}get mediaEnded(){return C(this,i.MEDIA_ENDED)}set mediaEnded(e){w(this,i.MEDIA_ENDED,e)}updateBar(){super.updateBar(),this.updateBufferedBar(),this.updateCurrentBox()}updateBufferedBar(){let e=this.mediaBuffered;if(!e.length)return;let t;if(this.mediaEnded)t=1;else{let n=this.mediaCurrentTime,[,r=this.mediaSeekableStart]=e.find(([e,t])=>e<=n&&n<=t)??[];t=nc(this,r)}let{style:n}=b(this.shadowRoot,`#buffered`);n.setProperty(`width`,`${t*100}%`)}updateCurrentBox(){if(!this.shadowRoot.querySelector(`slot[name="current"]`).assignedElements().length)return;let e=b(this.shadowRoot,`#current-rail`),t=b(this.shadowRoot,`[part~="current-box"]`),n=$(this,Us,Ws).call(this,X(this,Ps)),r=$(this,Gs,Ks).call(this,n,this.range.valueAsNumber),i=$(this,qs,Js).call(this,n,this.range.valueAsNumber);e.style.transform=`translateX(${r})`,e.style.setProperty(`--_range-width`,`${n.range.width}`),t.style.setProperty(`--_box-shift`,`${i}`),t.style.setProperty(`--_box-width`,`${n.box.width}px`),t.style.setProperty(`visibility`,`initial`)}handleEvent(e){switch(super.handleEvent(e),e.type){case`input`:$(this,$s,ec).call(this);break;case`pointermove`:$(this,Ys,Xs).call(this,e);break;case`pointerup`:X(this,Rs)&&Q(this,Rs,!1);break;case`pointerdown`:Q(this,Rs,!0);break;case`pointerleave`:$(this,Zs,Qs).call(this,null);break;case`transitionstart`:Ne(e.target,this)&&setTimeout(()=>X(this,zs).call(this),0)}}};ks=new WeakMap,As=new WeakMap,js=new WeakMap,Ms=new WeakMap,Ns=new WeakMap,Ps=new WeakMap,Fs=new WeakMap,Is=new WeakMap,Ls=new WeakMap,Rs=new WeakMap,zs=new WeakMap,Bs=new WeakSet,Vs=function(){return this.isConnected&&!this.mediaPaused&&!this.mediaLoading&&!this.mediaEnded&&this.mediaSeekableEnd>0&&Le(this)},Hs=new WeakMap,Us=new WeakSet,Ws=function(e){let t=((this.getAttribute(`bounds`)?Pe(this,`#${this.getAttribute(`bounds`)}`):this.parentElement)??this).getBoundingClientRect(),n=this.range.getBoundingClientRect(),r=e.offsetWidth;return{box:{width:r,min:-(n.left-t.left-r/2),max:t.right-n.left-r/2},bounds:t,range:n}},Gs=new WeakSet,Ks=function(e,t){let n=`${t*100}%`,{width:r,min:i,max:a}=e.box;if(!r)return n;if(Number.isNaN(i)||(n=`max(calc(1 / var(--_range-width) * 100 * ${i}% + var(--media-box-padding-left)), ${n})`),!Number.isNaN(a)){let e=`calc(1 / var(--_range-width) * 100 * ${a}% - var(--media-box-padding-right))`;n=`min(${n}, ${e})`}return n},qs=new WeakSet,Js=function(e,t){let{width:n,min:r,max:i}=e.box,a=t*e.range.width;if(a<r+X(this,Fs)){let t=e.range.left-e.bounds.left-X(this,Fs);return`${a-n/2+t}px`}if(a>i-X(this,Is)){let t=e.bounds.right-e.range.right-X(this,Is);return`${a+n/2-t-e.range.width}px`}return 0},Ys=new WeakSet,Xs=function(e){let t=[...X(this,js)].some(t=>e.composedPath().includes(t));if(!this.dragging&&(t||!e.composedPath().includes(this))){$(this,Zs,Qs).call(this,null);return}let n=this.mediaSeekableEnd;if(!n)return;let r=b(this.shadowRoot,`#preview-rail`),i=b(this.shadowRoot,`[part~="preview-box"]`),a=$(this,Us,Ws).call(this,X(this,Ns)),o=(e.clientX-a.range.left)/a.range.width;o=Math.max(0,Math.min(1,o));let s=$(this,Gs,Ks).call(this,a,o),c=$(this,qs,Js).call(this,a,o);r.style.transform=`translateX(${s})`,r.style.setProperty(`--_range-width`,`${a.range.width}`),i.style.setProperty(`--_box-shift`,`${c}`),i.style.setProperty(`--_box-width`,`${a.box.width}px`);let l=Math.round(X(this,Ms))-Math.round(o*n);Math.abs(l)<1&&o>.01&&o<.99||(Q(this,Ms,o*n),$(this,Zs,Qs).call(this,X(this,Ms)))},Zs=new WeakSet,Qs=function(t){this.dispatchEvent(new v.CustomEvent(e.MEDIA_PREVIEW_REQUEST,{composed:!0,bubbles:!0,detail:t}))},$s=new WeakSet,ec=function(){X(this,As).stop();let t=rc(this);this.dispatchEvent(new v.CustomEvent(e.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:t}))},ic.shadowRootOptions={mode:`open`},ic.getContainerTemplateHTML=function(e){return`
    <style>
      :host {
        --media-box-border-radius: 4px;
        --media-box-padding-left: 10px;
        --media-box-padding-right: 10px;
        --media-preview-border-radius: var(--media-box-border-radius);
        --media-box-arrow-offset: var(--media-box-border-radius);
        --_control-background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        --_preview-background: var(--media-preview-background, var(--_control-background));

        
        contain: layout;
      }

      #buffered {
        background: var(--media-time-range-buffered-color, rgb(255 255 255 / .4));
        position: absolute;
        height: 100%;
        will-change: width;
      }

      #preview-rail,
      #current-rail {
        width: 100%;
        position: absolute;
        left: 0;
        bottom: 100%;
        pointer-events: none;
        will-change: transform;
      }

      [part~="box"] {
        width: min-content;
        
        position: absolute;
        bottom: 100%;
        flex-direction: column;
        align-items: center;
        transform: translateX(-50%);
      }

      [part~="current-box"] {
        display: var(--media-current-box-display, var(--media-box-display, flex));
        margin: var(--media-current-box-margin, var(--media-box-margin, 0 0 5px));
        visibility: hidden;
      }

      [part~="preview-box"] {
        display: var(--media-preview-box-display, var(--media-box-display, flex));
        margin: var(--media-preview-box-margin, var(--media-box-margin, 0 0 5px));
        transition-property: var(--media-preview-transition-property, visibility, opacity);
        transition-duration: var(--media-preview-transition-duration-out, .25s);
        transition-delay: var(--media-preview-transition-delay-out, 0s);
        visibility: hidden;
        opacity: 0;
      }

      :host(:is([${i.MEDIA_PREVIEW_IMAGE}], [${i.MEDIA_PREVIEW_TIME}])[dragging]) [part~="preview-box"] {
        transition-duration: var(--media-preview-transition-duration-in, .5s);
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        visibility: visible;
        opacity: 1;
      }

      @media (hover: hover) {
        :host(:is([${i.MEDIA_PREVIEW_IMAGE}], [${i.MEDIA_PREVIEW_TIME}]):hover) [part~="preview-box"] {
          transition-duration: var(--media-preview-transition-duration-in, .5s);
          transition-delay: var(--media-preview-transition-delay-in, .25s);
          visibility: visible;
          opacity: 1;
        }
      }

      media-preview-thumbnail,
      ::slotted(media-preview-thumbnail) {
        visibility: hidden;
        
        transition: visibility 0s .25s;
        transition-delay: calc(var(--media-preview-transition-delay-out, 0s) + var(--media-preview-transition-duration-out, .25s));
        background: var(--media-preview-thumbnail-background, var(--_preview-background));
        box-shadow: var(--media-preview-thumbnail-box-shadow, 0 0 4px rgb(0 0 0 / .2));
        max-width: var(--media-preview-thumbnail-max-width, 180px);
        max-height: var(--media-preview-thumbnail-max-height, 160px);
        min-width: var(--media-preview-thumbnail-min-width, 120px);
        min-height: var(--media-preview-thumbnail-min-height, 80px);
        border: var(--media-preview-thumbnail-border);
        border-radius: var(--media-preview-thumbnail-border-radius,
          var(--media-preview-border-radius) var(--media-preview-border-radius) 0 0);
      }

      :host([${i.MEDIA_PREVIEW_IMAGE}][dragging]) media-preview-thumbnail,
      :host([${i.MEDIA_PREVIEW_IMAGE}][dragging]) ::slotted(media-preview-thumbnail) {
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        visibility: visible;
      }

      @media (hover: hover) {
        :host([${i.MEDIA_PREVIEW_IMAGE}]:hover) media-preview-thumbnail,
        :host([${i.MEDIA_PREVIEW_IMAGE}]:hover) ::slotted(media-preview-thumbnail) {
          transition-delay: var(--media-preview-transition-delay-in, .25s);
          visibility: visible;
        }

        :host([${i.MEDIA_PREVIEW_TIME}]:hover) {
          --media-time-range-hover-display: block;
        }
      }

      media-preview-chapter-display,
      ::slotted(media-preview-chapter-display) {
        font-size: var(--media-font-size, 13px);
        line-height: 17px;
        min-width: 0;
        visibility: hidden;
        
        transition: min-width 0s, border-radius 0s, margin 0s, padding 0s, visibility 0s;
        transition-delay: calc(var(--media-preview-transition-delay-out, 0s) + var(--media-preview-transition-duration-out, .25s));
        background: var(--media-preview-chapter-background, var(--_preview-background));
        border-radius: var(--media-preview-chapter-border-radius,
          var(--media-preview-border-radius) var(--media-preview-border-radius)
          var(--media-preview-border-radius) var(--media-preview-border-radius));
        padding: var(--media-preview-chapter-padding, 3.5px 9px);
        margin: var(--media-preview-chapter-margin, 0 0 5px);
        text-shadow: var(--media-preview-chapter-text-shadow, 0 0 4px rgb(0 0 0 / .75));
      }

      :host([${i.MEDIA_PREVIEW_IMAGE}]) media-preview-chapter-display,
      :host([${i.MEDIA_PREVIEW_IMAGE}]) ::slotted(media-preview-chapter-display) {
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        border-radius: var(--media-preview-chapter-border-radius, 0);
        padding: var(--media-preview-chapter-padding, 3.5px 9px 0);
        margin: var(--media-preview-chapter-margin, 0);
        min-width: 100%;
      }

      media-preview-chapter-display[${i.MEDIA_PREVIEW_CHAPTER}],
      ::slotted(media-preview-chapter-display[${i.MEDIA_PREVIEW_CHAPTER}]) {
        visibility: visible;
      }

      media-preview-chapter-display:not([aria-valuetext]),
      ::slotted(media-preview-chapter-display:not([aria-valuetext])) {
        display: none;
      }

      media-preview-time-display,
      ::slotted(media-preview-time-display),
      media-time-display,
      ::slotted(media-time-display) {
        font-size: var(--media-font-size, 13px);
        line-height: 17px;
        min-width: 0;
        
        transition: min-width 0s, border-radius 0s;
        transition-delay: calc(var(--media-preview-transition-delay-out, 0s) + var(--media-preview-transition-duration-out, .25s));
        background: var(--media-preview-time-background, var(--_preview-background));
        border-radius: var(--media-preview-time-border-radius,
          var(--media-preview-border-radius) var(--media-preview-border-radius)
          var(--media-preview-border-radius) var(--media-preview-border-radius));
        padding: var(--media-preview-time-padding, 3.5px 9px);
        margin: var(--media-preview-time-margin, 0);
        text-shadow: var(--media-preview-time-text-shadow, 0 0 4px rgb(0 0 0 / .75));
        transform: translateX(min(
          max(calc(50% - var(--_box-width) / 2),
          calc(var(--_box-shift, 0))),
          calc(var(--_box-width) / 2 - 50%)
        ));
      }

      :host([${i.MEDIA_PREVIEW_IMAGE}]) media-preview-time-display,
      :host([${i.MEDIA_PREVIEW_IMAGE}]) ::slotted(media-preview-time-display) {
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        border-radius: var(--media-preview-time-border-radius,
          0 0 var(--media-preview-border-radius) var(--media-preview-border-radius));
        min-width: 100%;
      }

      :host([${i.MEDIA_PREVIEW_TIME}]:hover) {
        --media-time-range-hover-display: block;
      }

      [part~="arrow"],
      ::slotted([part~="arrow"]) {
        display: var(--media-box-arrow-display, inline-block);
        transform: translateX(min(
          max(calc(50% - var(--_box-width) / 2 + var(--media-box-arrow-offset)),
          calc(var(--_box-shift, 0))),
          calc(var(--_box-width) / 2 - 50% - var(--media-box-arrow-offset))
        ));
        
        border-color: transparent;
        border-top-color: var(--media-box-arrow-background, var(--_control-background));
        border-width: var(--media-box-arrow-border-width,
          var(--media-box-arrow-height, 5px) var(--media-box-arrow-width, 6px) 0);
        border-style: solid;
        justify-content: center;
        height: 0;
      }
    </style>
    <div id="preview-rail">
      <slot name="preview" part="box preview-box">
        <media-preview-thumbnail>
          <template shadowrootmode="${Eo.shadowRootOptions.mode}">
            ${Eo.getTemplateHTML({})}
          </template>
        </media-preview-thumbnail>
        <media-preview-chapter-display></media-preview-chapter-display>
        <media-preview-time-display></media-preview-time-display>
        <slot name="preview-arrow"><div part="arrow"></div></slot>
      </slot>
    </div>
    <div id="current-rail">
      <slot name="current" part="box current-box">
        
      </slot>
    </div>
  `},v.customElements.get(`media-time-range`)||v.customElements.define(`media-time-range`,ic);var ac=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},oc=(e,t,n)=>(ac(e,t,`read from private field`),n?n.call(e):t.get(e)),sc=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},cc,lc=1,uc=e=>e.mediaMuted?0:e.mediaVolume,dc=e=>`${Math.round(e*100)}%`,fc=class extends Bi{constructor(){super(...arguments),sc(this,cc,()=>{let t=this.range.value,n=new v.CustomEvent(e.MEDIA_VOLUME_REQUEST,{composed:!0,bubbles:!0,detail:t});this.dispatchEvent(n)})}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_VOLUME,i.MEDIA_MUTED,i.MEDIA_VOLUME_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),this.range.setAttribute(`aria-label`,_(`volume`)),this.range.addEventListener(`input`,oc(this,cc))}disconnectedCallback(){this.range.removeEventListener(`input`,oc(this,cc)),super.disconnectedCallback()}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),(e===i.MEDIA_VOLUME||e===i.MEDIA_MUTED)&&(this.range.valueAsNumber=uc(this),this.range.setAttribute(`aria-valuetext`,dc(this.range.valueAsNumber)),this.updateBar())}get mediaVolume(){return x(this,i.MEDIA_VOLUME,lc)}set mediaVolume(e){S(this,i.MEDIA_VOLUME,e)}get mediaMuted(){return C(this,i.MEDIA_MUTED)}set mediaMuted(e){w(this,i.MEDIA_MUTED,e)}get mediaVolumeUnavailable(){return T(this,i.MEDIA_VOLUME_UNAVAILABLE)}set mediaVolumeUnavailable(e){E(this,i.MEDIA_VOLUME_UNAVAILABLE,e)}};cc=new WeakMap,v.customElements.get(`media-volume-range`)||v.customElements.define(`media-volume-range`,fc);var pc=class extends H{constructor(){super(...arguments),this.container=null}static get observedAttributes(){return[...super.observedAttributes,i.MEDIA_LOOP]}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`switch`),this.container=this.shadowRoot?.querySelector(`#icon`)||null,this.container&&(this.container.textContent=_(`Loop`))}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===i.MEDIA_LOOP&&this.container&&this.setAttribute(`aria-checked`,this.mediaLoop?`true`:`false`)}get mediaLoop(){return C(this,i.MEDIA_LOOP)}set mediaLoop(e){w(this,i.MEDIA_LOOP,e)}handleClick(){let t=!this.mediaLoop,n=new v.CustomEvent(e.MEDIA_LOOP_REQUEST,{composed:!0,bubbles:!0,detail:t});this.dispatchEvent(n)}};pc.getSlotTemplateHTML=function(e){return`
      <style>
        :host {
          min-width: 4ch;
          padding: var(--media-button-padding, var(--media-control-padding, 10px 5px));
          width: 100%;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 1rem;
          font-weight: var(--media-button-font-weight, normal);
        }

        #checked-indicator {
          display: none;
        }

        :host([${i.MEDIA_LOOP}]) #checked-indicator {
          display: block;
        }
      </style>
      
      <span id="icon">
     </span>

      <div id="checked-indicator">
        <svg aria-hidden="true" viewBox="0 1 24 24" part="checked-indicator indicator">
          <path d="m10 15.17 9.193-9.191 1.414 1.414-10.606 10.606-6.364-6.364 1.414-1.414 4.95 4.95Z"/>
        </svg>
      </div>
    `},pc.getTooltipContentHTML=function(){return _(`Loop`)},v.customElements.get(`media-loop-button`)||v.customElements.define(`media-loop-button`,pc),se(`zh-CN`,{"Start airplay":`开始 AirPlay`,"Stop airplay":`停止 AirPlay`,Audio:`音频`,Captions:`字幕`,"Enable captions":`开启字幕`,"Disable captions":`关闭字幕`,"Start casting":`开始投屏`,"Stop casting":`停止投屏`,"Enter fullscreen mode":`进入全屏`,"Exit fullscreen mode":`退出全屏`,Mute:`静音`,Unmute:`恢复音量`,Loop:`循环播放`,"Enter picture in picture mode":`开启画中画`,"Exit picture in picture mode":`关闭画中画`,Play:`播放`,Pause:`暂停`,"Playback rate":`播放速度`,"Playback rate {playbackRate}":`播放速度：{playbackRate}`,Quality:`清晰度`,"Seek backward":`快退`,"Seek forward":`快进`,Settings:`设置`,Auto:`自动`,"audio player":`音频播放器`,"video player":`视频播放器`,volume:`音量`,seek:`跳转`,"closed captions":`隐藏式辅助字幕`,"current playback rate":`当前播放速度`,"playback time":`播放时间`,"media loading":`媒体加载中...`,settings:`设置`,"audio tracks":`音轨`,quality:`清晰度`,play:`播放`,pause:`暂停`,mute:`静音`,unmute:`恢复音量`,"chapter: {chapterName}":`章节: {chapterName}`,live:`直播`,Off:`关闭`,"start airplay":`开始 AirPlay`,"stop airplay":`停止 AirPlay`,"start casting":`开始投屏`,"stop casting":`停止投屏`,"enter fullscreen mode":`进入全屏`,"exit fullscreen mode":`退出全屏`,"enter picture in picture mode":`开启画中画`,"exit picture in picture mode":`关闭画中画`,"seek to live":`跳转至直播进度`,"playing live":`正在直播中`,"seek back {seekOffset} seconds":`快退 {seekOffset} 秒`,"seek forward {seekOffset} seconds":`快进 {seekOffset} 秒`,"Network Error":`网络错误`,"Decode Error":`解码失败`,"Source Not Supported":`不支持的媒体来源`,"Encryption Error":`加密错误`,"A network error caused the media download to fail.":`媒体下载失败，请检查网络连接。`,"A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.":`媒体错误导致播放中止。可能是文件损坏，或浏览器不支持该格式。`,"An unsupported error occurred. The server or network failed, or your browser does not support this format.":`发生未支持的错误，可能是服务器或网络故障，或浏览器不支持该格式。`,"The media is encrypted and there are no keys to decrypt it.":`媒体已加密，缺少解密密钥。`,hour:`小时`,hours:`小时`,minute:`分钟`,minutes:`分钟`,second:`秒`,seconds:`秒`,"{time} remaining":`剩余 {time}`,"{currentTime} of {totalTime}":`{currentTime} / {totalTime}`,"video not loaded, unknown time.":`视频未加载，时间未知。`});export{oe as t};