// Hall: faiths and thinkers.
export const FAITHS = {
  id: 'faiths', name: 'Other faiths and philosophy', when: '6th century BCE onwards',
  opening: 'In one lifetime, in one small stretch of the Ganga plain, sixty teachers gave sixty answers to the same question: why do we suffer?',
  intro: 'Buddhism and Jainism have halls of their own. This one keeps the others who argued in the same halls and groves: the Ajivikas, the Charvakas, the six systems, the followers of Vishnu, Shiva and the Goddess, and the faiths that came later.',
  exhibits: [
    {
      id: 'others', room: 'Other voices', title: 'Ajivikas, Charvakas and doubters', photo: null,
      facts: [['Ajivika', 'Makkhali Gosala; all is fate, niyati'], ['Charvaka, Lokayata', 'Ajita Kesakambalin among early voices; only this world'], ['Ajnana', 'We cannot know'], ['Accepts Vedas?', 'None of them']],
      about: [
        'An Ajivika said that life is like a ball of thread. Throw it, and it will unwind exactly as far as it was always going to.',
        'A Charvaka said to live well, even on borrowed money, for once burnt, nobody comes back. Perception alone is proof. There are four elements, for ether cannot be seen.',
        'We know them mostly through people who disliked them, so read those reports with care.',
      ],
      hook: 'Fate = Ajivika. Feast = Charvaka.',
    },
    {
      id: 'six-systems', room: 'Six systems', title: 'Six ways to see: Shad Darshana', photo: 'patanjali', photoNote: 'Patanjali of the Yoga school, a modern statue',
      facts: [['Samkhya', 'Kapila'], ['Yoga', 'Patanjali'], ['Nyaya', 'Gautama'], ['Vaisheshika', 'Kanada'], ['Mimamsa', 'Jaimini'], ['Vedanta', 'Badarayana']],
      about: [
        'All six accept the Vedas, which is why they are called astika. They come in pairs: Samkhya and Yoga, Nyaya and Vaisheshika, Mimamsa and Vedanta.',
        'Samkhya sees two things, Purusha (spirit) and Prakriti (nature, with three gunas). Knowing the difference sets you free. Early Samkhya does not need a God, but it does accept rebirth. Yoga adds practice in eight limbs, and a God to look up to.',
        'Nyaya is logic, with proof by perception, inference, comparison and word. Vaisheshika says that things are made of atoms.',
        'Mimamsa looks at the early Vedas and says that ritual action, karma, brings the result. Vedanta looks at the Upanishads, the end of the Vedas, and asks about Brahman.',
      ],
      hook: 'Pairs: count and practise, reason and atom, ritual and Brahman.',
    },
    {
      id: 'vedanta', room: 'Six systems', title: 'Schools of Vedanta', photo: 'shankara', photoNote: 'Adi Shankara, painted by Raja Ravi Varma',
      facts: [['Advaita', 'Shankara: Brahman alone is real'], ['Vishishtadvaita', 'Ramanuja: one, but with qualities'], ['Dvaita', 'Madhva: God and soul are two'], ['Dvaitadvaita', 'Nimbarka: both one and two'], ['Shuddhadvaita', 'Vallabha: pure oneness'], ['Achintya Bhedabheda', 'Chaitanya: one and different, beyond thought']],
      about: ['The question is simple. What is the link between you and God? For Shankara, the wave is only water. For Ramanuja, you are a part, like a limb of a body, and love is the way. For Madhva, the servant is never the master.', 'Shankara, from Kaladi in Kerala, set up mathas at Sringeri, Dwarka, Puri and Badrinath.'],
      hook: 'Shankara knows, Ramanuja loves, Madhva serves.',
    },
    {
      id: 'puranic', room: 'Hindu paths', title: 'Vishnu, Shiva, Shakti', photo: 'dashavatara', photoNote: 'Ten forms of Vishnu, Andhra Pradesh, 19th century',
      facts: [['Vaishnava', 'Vishnu and his avatars'], ['Shaiva', 'Pashupata, Kapalika, Kalamukha, Mattamayura, Lingayat, Nath'], ['Shakta', 'The Goddess; Tantra'], ['Smarta', 'Five gods as equals: panchayatana puja']],
      about: ['Sacrifice in the open slowly gave way to puja before an image. The Puranas carried stories to those who were kept away from the Vedas.', 'The Bhagavata path is old. At Besnagar a Greek envoy, Heliodorus, raised a pillar to Vasudeva around 110 BCE.', 'Local gods were brought in as forms of Vishnu, Shiva or the Goddess. Jagannath of Puri is the great example.'],
      hook: 'Mattamayura was a Shaiva order.',
    },
    {
      id: 'sikh', room: 'Later faiths', title: 'Sikhism', photo: 'guru-nanak',
      facts: [['First Guru', 'Nanak, 1469–1539'], ['Scripture', 'Adi Granth, put together by Guru Arjan in 1604'], ['Khalsa', 'Guru Gobind Singh, 1699'], ['After him', 'The Guru Granth Sahib is the Guru']],
      about: ['Nanak taught one formless God, honest work, sharing and the repeating of the Name. He started sangat, where all sit together, and langar, where all eat together.', 'Guru Angad shaped the Gurmukhi script. Guru Ram Das founded Amritsar. Guru Arjan was killed under Jahangir. Guru Hargobind wore two swords, miri and piri, for worldly and spiritual power, and built the Akal Takht. Guru Tegh Bahadur was killed in Delhi in 1675.', 'The five signs of the Khalsa are kesh, kangha, kara, kachha and kirpan.', 'The Guru Granth Sahib also holds verses by Kabir, Ravidas, Namdev and Baba Farid.'],
      hook: 'Arjan compiled, Hargobind armed, Gobind Singh made the Khalsa.',
    },
    {
      id: 'west', room: 'Later faiths', title: 'Islam, Christianity, Parsis and Jews', photo: 'cheraman', photoNote: 'A model of the old Cheraman mosque, Kerala',
      facts: [['Islam', 'Kerala coast through Arab trade; Sind 712'], ['Christianity', 'Tradition of St Thomas, 52 CE'], ['Parsis', 'From Iran to Sanjan, Gujarat'], ['Jews', 'Cochin; Bene Israel; Baghdadi; Bnei Menashe']],
      about: ['These faiths came by sea with traders and with people who needed a safe home, long before most invasions.', 'Parsis follow Zarathustra. Their God is Ahura Mazda, their book the Avesta. Fire is a sign of truth, not a god.', 'Jews read the Torah and pray in a synagogue. The Paradesi Synagogue in Kochi was built in 1568. Bnei Menashe live in Manipur and Mizoram.', 'Islam rests on five duties: faith, prayer, charity (zakat), the Ramzan fast and Hajj. Sunnis and Shias differ on who should have led after the Prophet. Muharram mourns Imam Husain at Karbala.'],
      hook: 'Bene Israel speak Marathi. Cochin Jews speak Malayalam.',
    },
    {
      id: 'reform', room: 'Later faiths', title: 'Reform in the 19th century', photo: 'vivekananda', photoNote: 'Swami Vivekananda, Chicago, 1893',
      facts: [['Brahmo Samaj', 'Rammohan Roy, 1828'], ['Prarthana Samaj', 'Atmaram Pandurang, 1867'], ['Arya Samaj', 'Dayananda Saraswati, 1875'], ['Ramakrishna Mission', 'Vivekananda, 1897'], ['Aligarh', 'Sayyid Ahmad Khan, college in 1875']],
      about: ['New schools, printing and British rule pushed Indians to look hard at their own customs. Some went back to the Vedas, some to reason and some to service.', 'The Faraizi movement of Haji Shariatullah in Bengal and the Ahmadiyya of Mirza Ghulam Ahmad in Punjab belong to the same century.', 'In 1956 B.R. Ambedkar took up Buddhism at Nagpur with a very large number of followers. His reading of it, about equality, is called Navayana.'],
      hook: 'Brahmo 1828, Arya 1875, Ramakrishna Mission 1897.',
    },
  ],
  small: [
    ['Vaishnava groups', [['Shri', 'Ramanuja'], ['Brahma', 'Madhva'], ['Rudra', 'Vallabha\'s line'], ['Sanaka or Kumara', 'Nimbarka'], ['Ramanandi', 'The largest monastic order'], ['Varkari', 'Vithoba of Pandharpur; the Vari walk']]],
    ['More groups', [['Dashanami', 'Ten orders of monks linked with Shankara'], ['Aghori', 'Bhairava; cremation grounds'], ['Siddhars', 'Tamil poets and healers'], ['Shrauta Nambudiris', 'Keep Vedic fire rituals in Kerala'], ['Parsi calendars', 'Shahenshahi, Kadmi, Fasli'], ['Four aims of life', 'Dharma, artha, kama, moksha'], ['Four stages', 'Brahmacharya, grihastha, vanaprastha, sannyasa']]],
  ],
  sites: [['Barabar', 'Bihar', 'Ajivika caves'], ['Pandharpur', 'Maharashtra', 'Vithoba'], ['Udvada', 'Gujarat', 'Parsi fire'], ['Amritsar', 'Punjab', 'Harmandir Sahib']],
  must: ['Lokayata and Kapalika are not among the six systems.', 'Mimamsa: liberation through karma, that is, ritual duty.', 'Charvakas accept only what the senses show, and deny an afterlife.'],
  pyq: ['2014-A-047', '2013-A-058', '1996-archive-071', '1995-archive-042', 'cse-1994-pyqp-051103c753f6e9e4'],
  mains: ['cse-mains-2020-gs1-11', 'cse-mains-2014-gs1-03', 'cse-mains-2018-gs1-02', 'cse-mains-2023-gs1-11'],
}
