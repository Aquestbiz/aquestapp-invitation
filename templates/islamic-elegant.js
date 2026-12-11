/* Isolated renderer for AQUEST INVITATION — Islamic Elegant */
(function(){
  'use strict';
  function esc(value){
    return String(value == null ? '' : value).replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function render(data){
    var d=data||{};
    var map=d.mapUrl ? '<p><a href="'+esc(d.mapUrl)+'" target="_blank" rel="noopener noreferrer">Petunjuk lokasi acara</a></p>' : '';
    var story=d.story ? '<p>'+esc(d.story)+'</p>' : '<p>Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.</p>';
    return '<article class="invite islamic-invite">'+
      '<div class="islamic-bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>'+
      '<div class="islamic-kicker">The Wedding Celebration</div>'+
      '<div class="islamic-rule"></div>'+
      '<p>Dengan penuh rasa syukur dan kebahagiaan</p>'+
      '<h1>'+esc(d.groom)+' <span class="islamic-amp">&</span> '+esc(d.bride)+'</h1>'+
      '<div class="islamic-rule"></div>'+story+
      '<div class="islamic-date">'+esc(d.eventDate||'Tanggal acara')+' &nbsp; · &nbsp; '+esc(d.eventTime||'Waktu acara')+'</div>'+
      '<div class="islamic-place"><div class="islamic-kicker">Tempat Acara</div><p><b>'+esc(d.eventLocation||'Lokasi acara')+'</b></p>'+map+'</div>'+
      '<p>Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.</p>'+
      '<div class="islamic-footer">Wassalamu’alaikum warahmatullahi wabarakatuh</div>'+
    '</article>';
  }
  window.AquestIslamicElegant={render:render};
})();